import { Component, OnInit, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { AuthService } from '../../../core/auth/auth.service';
import { SignalRService } from '../../../core/services/signalr.service';
import { 
  AppointmentsClient, 
  DoctorsClient, 
  AppointmentDto, 
  DoctorSummaryDto,
  BookAppointmentCommand,
  CancelAppointmentCommand,
  VisitType,
  AppointmentPriority,
  AppointmentStatus
} from '../../../core/api/mediqueue-api';
import { ApiErrorHandlerService } from '../../../core/services/api-error-handler.service';

const AS = AppointmentStatus;

@Component({
  selector: 'app-my-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './my-appointments.component.html',
})
export class MyAppointmentsComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly appointmentsClient = inject(AppointmentsClient);
  private readonly doctorsClient = inject(DoctorsClient);
  private readonly signalr = inject(SignalRService);
  private readonly apiErrorHandler = inject(ApiErrorHandlerService);

  isLoading = signal(true);
  appointments = signal<AppointmentDto[]>([]);
  doctors = signal<DoctorSummaryDto[]>([]);
  activeFilter = signal<'all' | 'upcoming' | 'past' | 'cancelled'>('all');

  constructor() {
    effect(() => {
      const slot = this.signalr.onSlotUpdated();
      const appt = this.signalr.onAppointmentChanged();
      if (slot || appt) {
        this.loadData();
      }
    });
  }

  // Booking Modal State
  showBookModal = signal(false);
  isSubmitting = signal(false);
  errorMsg = signal('');
  successMsg = signal('');

  // Booking Form FormModel
  bookingForm = {
    doctorId: '',
    dateTime: '',
    visitType: '1', // 1 = General
    priority: '1',  // 1 = Routine
    chiefComplaint: '',
    notes: ''
  };

  // Filtered appointments list
  filteredAppointments = computed(() => {
    const list = this.appointments();
    const filter = this.activeFilter();
    const now = new Date();

    return list.filter(app => {
      if (!app.scheduledAt) return true;
      const appTime = new Date(app.scheduledAt);
      const isPast = appTime < now;
      const isCancelled = app.status === AS._6;

      if (filter === 'upcoming') {
        return !isPast && !isCancelled && app.status !== AS._5;
      }
      if (filter === 'past') {
        return (isPast || app.status === AS._5) && !isCancelled;
      }
      if (filter === 'cancelled') {
        return isCancelled;
      }
      return true; // 'all'
    }).sort((a, b) => new Date(b.scheduledAt!).getTime() - new Date(a.scheduledAt!).getTime());
  });

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    const patientId = this.auth.currentUser()?.patientId;
    if (!patientId) {
      this.isLoading.set(false);
      return;
    }

    this.isLoading.set(true);

    // Load appointments and doctors in parallel
    this.appointmentsClient.patient(patientId, 1, 100).subscribe({
      next: (res: any) => {
        if (res && res.items) {
          this.appointments.set(res.items);
        }
        this.loadDoctors();
      },
      error: (err: any) => {
        this.apiErrorHandler.handle(err);
        this.loadDoctors();
      }
    });
  }

  loadDoctors() {
    this.doctorsClient.doctorsGET(1, 100).subscribe({
      next: (res: any) => {
        if (res && res.items) {
          this.doctors.set(res.items);
        }
        this.isLoading.set(false);
      },
      error: (err: any) => {
        this.apiErrorHandler.handle(err);
        this.isLoading.set(false);
      }
    });
  }

  /** MedicalSpecialty enum: GeneralPractice=1 … InternalMedicine=21 */
  specialtyLabel(s?: number): string {
    const names: Record<number, string> = {
      1: 'General Practice', 2: 'Cardiology', 3: 'Orthopedics', 4: 'Dermatology',
      5: 'Pediatrics', 6: 'Ophthalmology', 7: 'ENT', 8: 'Neurology',
      9: 'General Surgery', 10: 'OB/GYN', 11: 'Urology', 12: 'Psychiatry',
      13: 'Endocrinology', 14: 'Gastroenterology', 15: 'Pulmonology',
      16: 'Nephrology', 17: 'Oncology', 18: 'Rheumatology', 19: 'Dentistry',
      20: 'Emergency Medicine', 21: 'Internal Medicine',
    };
    return names[s ?? 0] ?? 'General Practice';
  }

  openBookingModal() {
    this.bookingForm = {
      doctorId: this.doctors().length > 0 ? this.doctors()[0].id! : '',
      dateTime: '',
      visitType: '1',
      priority: '1',
      chiefComplaint: '',
      notes: ''
    };
    this.errorMsg.set('');
    this.successMsg.set('');
    this.showBookModal.set(true);
  }

  closeBookingModal() {
    this.showBookModal.set(false);
  }

  async onBookSubmit() {
    const patientId = this.auth.currentUser()?.patientId;
    if (!patientId) {
      this.errorMsg.set('Invalid session. Please login again.');
      return;
    }

    if (!this.bookingForm.doctorId || !this.bookingForm.dateTime || !this.bookingForm.chiefComplaint.trim()) {
      this.errorMsg.set('Please fill out all required fields.');
      return;
    }

    this.isSubmitting.set(true);
    this.errorMsg.set('');

    // datetime-local yields wall-clock digits ("2026-11-14T09:20"); append a
    // fake "Z" so the backend (which stores wall time verbatim) receives the
    // exact slot the patient picked instead of a timezone-shifted instant.
    const dt = this.bookingForm.dateTime;
    const fakeUtc = dt.length === 16 ? new Date(dt + ':00Z') : new Date(dt + 'Z');

    const command = new BookAppointmentCommand({
      patientId: patientId,
      doctorId: this.bookingForm.doctorId,
      scheduledAt: fakeUtc,
      durationMinutes: 30,
      visitType: Number(this.bookingForm.visitType) as VisitType,
      priority: Number(this.bookingForm.priority) as AppointmentPriority,
      chiefComplaint: this.bookingForm.chiefComplaint.trim(),
      notes: this.bookingForm.notes.trim() || undefined
    });

    this.appointmentsClient.appointmentsPOST(command).subscribe({
      next: () => {
        this.successMsg.set('Your appointment request was booked successfully!');
        setTimeout(() => {
          this.showBookModal.set(false);
          this.loadData();
        }, 1500);
      },
      error: (err: any) => {
        this.apiErrorHandler.handle(err);
        this.errorMsg.set('An error occurred while booking. Please try again.');
        this.isSubmitting.set(false);
      }
    });
  }

  cancelAppointment(id: string) {
    if (!confirm('Are you sure you want to cancel this appointment?')) return;

    this.appointmentsClient.cancel(id, new CancelAppointmentCommand({ reason: 'Patient cancelled' })).subscribe({
      next: () => {
        this.loadData();
      },
      error: (err: any) => {
        this.apiErrorHandler.handle(err);
        alert('Could not cancel appointment. It may already be in progress.');
      }
    });
  }

  getStatusLabel(status: AppointmentStatus | undefined): string {
    // Backend enum: Scheduled=1, Confirmed=2, CheckedIn=3, InProgress=4,
    // Completed=5, Cancelled=6, NoShow=7, Rescheduled=8
    switch (status) {
      case AS._1: return 'Scheduled';
      case AS._2: return 'Confirmed';
      case AS._3: return 'Checked In';
      case AS._4: return 'In Session';
      case AS._5: return 'Completed';
      case AS._6: return 'Cancelled';
      case AS._7: return 'No Show';
      case AS._8: return 'Rescheduled';
      default: return 'Unknown';
    }
  }

  getSeverityClass(status: AppointmentStatus | undefined): string {
    switch (status) {
      case AS._1: return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case AS._2: return 'bg-teal-500/10 text-teal-400 border border-teal-500/20';
      case AS._3: return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      case AS._4: return 'bg-purple-500/10 text-purple-400 border border-purple-500/20';
      case AS._5: return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case AS._6: return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
      case AS._7: return 'bg-mq-700 text-mq-s400';
      case AS._8: return 'bg-mq-700 text-mq-s400';
      default: return 'bg-mq-700 text-mq-s300';
    }
  }

  canCancel(status: AppointmentStatus | undefined): boolean {
    // Domain rule: Cancel allowed for everything except Completed/Cancelled.
    return status !== AS._5 && status !== AS._6;
  }
}
