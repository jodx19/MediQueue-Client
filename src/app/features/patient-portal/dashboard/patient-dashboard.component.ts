import { Component, OnInit, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { AuthService } from '../../../core/auth/auth.service';
import { SignalRService } from '../../../core/services/signalr.service';
import {
  PatientsClient,
  AppointmentsClient,
  ClinicalVisitsClient,
  InvoicesClient,
  PatientDetailDto,
  AppointmentDto,
  ClinicalVisitSummaryDto,
  InvoiceDto,
  InvoiceStatus,
  AppointmentStatus
} from '../../../core/api/mediqueue-api';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ApiErrorHandlerService } from '../../../core/services/api-error-handler.service';

const IS = InvoiceStatus;
const AS = AppointmentStatus;

@Component({
  selector: 'app-patient-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  templateUrl: './patient-dashboard.component.html',
})
export class PatientDashboardComponent implements OnInit {
  readonly auth = inject(AuthService);

  /** BloodType enum: Unknown=0, A+=1 … O-=8 */
  bloodTypeName(b?: number): string {
    const names = ['غير معروف', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    return (b === null || b === undefined) ? '—' : (names[b] ?? String(b));
  }

  private readonly patientsClient = inject(PatientsClient);
  private readonly appointmentsClient = inject(AppointmentsClient);
  private readonly visitsClient = inject(ClinicalVisitsClient);
  private readonly invoicesClient = inject(InvoicesClient);
  private readonly signalr = inject(SignalRService);
  private readonly apiErrorHandler = inject(ApiErrorHandlerService);

  isLoading = signal(true);
  patientDetails = signal<PatientDetailDto | null>(null);
  upcomingAppointments = signal<AppointmentDto[]>([]);
  recentVisits = signal<ClinicalVisitSummaryDto[]>([]);
  invoices = signal<InvoiceDto[]>([]);

  constructor() {
    effect(() => {
      const slot = this.signalr.onSlotUpdated();
      const appt = this.signalr.onAppointmentChanged();
      const paid = this.signalr.onInvoicePaid();
      const rx = this.signalr.onPrescriptionReady();
      if (slot || appt || paid || rx) {
        this.loadData();
      }
    });
  }

  isInvoiceUnpaid(inv: InvoiceDto): boolean {
    return inv.status === IS._2 || inv.status === IS._3 || inv.status === IS._5;
  }

  unpaidCount = computed(() => {
    return this.invoices().filter(inv => this.isInvoiceUnpaid(inv)).length;
  });

  totalUnpaidAmount = computed(() => {
    return this.invoices()
      .filter(inv => this.isInvoiceUnpaid(inv))
      .reduce((sum, inv) => sum + (inv.remainingAmount ?? inv.totalAmount ?? 0), 0);
  });

  nextAppointment = computed(() => {
    const now = new Date();
    const future = this.upcomingAppointments()
      .filter(app => app.scheduledAt && new Date(app.scheduledAt) > now && app.status !== AS._5 && app.status !== AS._6)
      .sort((a, b) => new Date(a.scheduledAt!).getTime() - new Date(b.scheduledAt!).getTime());
    return future[0] || null;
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

    forkJoin({
      details: this.patientsClient.patientsGET2(patientId).pipe(catchError(() => of(null))),
      appointments: this.appointmentsClient.patient(patientId, 1, 10).pipe(catchError(() => of(null))),
      visits: this.visitsClient.patient2(patientId, 1, 5).pipe(catchError(() => of(null))),
      invoices: this.invoicesClient.patient3(patientId, 1, 10).pipe(catchError(() => of(null)))
    }).subscribe({
      next: (res: any) => {
        if (res.details) {
          this.patientDetails.set(res.details);
        }
        if (res.appointments && res.appointments.items) {
          this.upcomingAppointments.set(res.appointments.items);
        }
        if (res.visits && res.visits.items) {
          this.recentVisits.set(res.visits.items);
        }
        if (res.invoices && res.invoices.items) {
          this.invoices.set(res.invoices.items);
        }
        this.isLoading.set(false);
      },
      error: (err: any) => {
        this.apiErrorHandler.handle(err);
        this.isLoading.set(false);
      }
    });
  }

  getSeverityClass(status: any): string {
    if (status === IS._4 || status === AS._4 || status === AS._1) {
      return 'bg-ds-st-done-bg text-ds-st-done-ink border border-ds-st-done-ink/20';
    }
    if (status === IS._3 || status === AS._2 || status === AS._3) {
      return 'bg-ds-st-wait-bg text-ds-st-wait-ink border border-ds-st-wait-ink/20';
    }
    if (status === IS._2 || status === IS._5 || status === AS._5 || status === AS._6) {
      return 'bg-ds-st-late-bg text-ds-st-late-ink border border-ds-st-late-ink/20';
    }
    return 'bg-ds-st-muted-bg text-ds-st-muted-ink';
  }

  getStatusLabel(status: any): string {
    if (status === IS._1) return 'مسودة';
    if (status === IS._2) return 'غير مدفوعة';
    if (status === IS._3) return 'مدفوعة جزئياً';
    if (status === IS._4) return 'مدفوعة';
    if (status === IS._5) return 'متأخرة السداد';
    if (status === IS._6) return 'ملغاة';

    if (status === AS._1) return 'مجدول';
    if (status === AS._2) return 'حاضر في الانتظار';
    if (status === AS._3) return 'في غرفة الكشف';
    if (status === AS._4) return 'مكتمل';
    if (status === AS._5) return 'ملغي';
    if (status === AS._6) return 'لم يحضر';

    return 'غير محدد';
  }
}
