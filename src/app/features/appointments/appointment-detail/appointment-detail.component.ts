import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { firstValueFrom } from 'rxjs';
import {
  AppointmentsClient, AppointmentDto, AppointmentStatus,
  RescheduleAppointmentCommand,
} from '../../../core/api/mediqueue-api';
import { NotificationService } from '../../../core/services/notification.service';
import { ClinicalVisitsClient } from '../../../core/api/mediqueue-api';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-appointment-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './appointment-detail.component.html',
})
export class AppointmentDetailComponent implements OnInit {
  private readonly appointmentsClient = inject(AppointmentsClient);
  private readonly visitsClient       = inject(ClinicalVisitsClient);
  private readonly notify             = inject(NotificationService);
  private readonly route              = inject(ActivatedRoute);
  public  readonly router             = inject(Router);
  private readonly auth               = inject(AuthService);

  /** Starting/continuing a clinical visit is a doctor-only action (backend
   *  PUT /start is DoctorOnly) — hide the button for other roles. */
  isDoctor = computed(() => this.auth.userRole() === 'Doctor');

  appointment     = signal<AppointmentDto | null>(null);
  isLoading       = signal(true);
  isSubmitting    = signal(false);
  id              = '';

  // ── Reschedule ────────────────────────────────────────────────────────
  // Only appointments still in the "Scheduled" state can be rescheduled —
  // once the patient has checked in or the encounter has begun, the time
  // is no longer movable. RescheduleAppointmentCommand carries only the
  // new timestamp + appointmentId (no reason field on the backend), so we
  // don't expose one in the UI.
  showReschedule = signal(false);
  newScheduledAt = '';

  // Earliest selectable time = now + 30 min, formatted as the yyyy-MM-ddTHH:mm
  // value a datetime-local input expects. This guards against rescheduling
  // to a time in the past or in the immediate buffer window.
  readonly minDate = computed(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 30);
    return now.toISOString().slice(0, 16);
  });

  // Only Scheduled (_1) appointments are reschedulable. Other statuses are
  // either already in progress, completed, or cancelled and would silently
  // fail on the server.
  readonly canReschedule = computed(() =>
    this.appointment()?.status === AppointmentStatus._1
  );

  /** Confirm/Check-In are staff actions (AdminOrReceptionist on the backend). */
  isStaff = computed(() => {
    const r = this.auth.userRole();
    return r === 'Admin' || r === 'Receptionist';
  });

  async ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id')!;
    await this.loadAppointment();
  }

  async loadAppointment() {
    this.isLoading.set(true);
    try {
      const result = await firstValueFrom(this.appointmentsClient.appointmentsGET(this.id));
      this.appointment.set(result);
    } catch (err) {
      this.notify.error('تعذر تحميل تفاصيل الموعد');
    } finally {
      this.isLoading.set(false);
    }
  }

  /** First human-readable error from the API envelope { isSuccess, errors[] }. */
  private apiError(err: any, fallback: string): string {
    return err?.error?.errors?.[0] ?? err?.error?.detail ?? fallback;
  }

  async confirmAppointment() {
    try {
      const result = await firstValueFrom(this.appointmentsClient.confirm(this.id));
      this.appointment.set(result);
      this.notify.success('تم تأكيد الموعد بنجاح!');
    } catch (err: any) {
      this.notify.error(this.apiError(err, 'تعذر تأكيد الموعد'));
    }
  }

  async checkIn() {
    try {
      const result = await firstValueFrom(this.appointmentsClient.checkIn(this.id));
      this.appointment.set(result);
      this.notify.success('تم تسجيل حضور المريض!');
    } catch (err: any) {
      this.notify.error(this.apiError(err, 'تعذر تسجيل الحضور'));
    }
  }

  async startVisit() {
    const appt = this.appointment();
    if (appt && appt.status === AppointmentStatus._3) {
      try {
        const started = await firstValueFrom(this.appointmentsClient.start(this.id));
        this.appointment.set(started);
        this.notify.success('تم بدء الزيارة الطبية');
      } catch (err: any) {
        this.notify.error(this.apiError(err, 'تعذر بدء الزيارة'));
        return;
      }
    }
    try {
      const visit = await firstValueFrom(this.visitsClient.appointment(this.id));
      if (visit?.id) {
        this.router.navigate(['/clinical-visits', visit.id]);
      }
    } catch (err: any) {
      this.notify.error('تعذر فتح الزيارة الطبية');
    }
  }

  async rescheduleAppointment() {
    if (!this.newScheduledAt) return;
    this.isSubmitting.set(true);
    try {
      await firstValueFrom(this.appointmentsClient.reschedule(
        this.id,
        new RescheduleAppointmentCommand({
          appointmentId:   this.id,
          newScheduledAt:  new Date(this.newScheduledAt),
        }),
      ));
      this.notify.success('تم تعديل موعد الزيارة');
      this.showReschedule.set(false);
      this.newScheduledAt = '';
      await this.loadAppointment();
    } catch (err: any) {
      this.notify.error(err?.error?.detail ?? 'تعذر إعادة الجدولة');
    } finally {
      this.isSubmitting.set(false);
    }
  }

  AppointmentStatus = AppointmentStatus;

  getVisitTypeName(type?: number): string {
    // VisitType enum: InPerson=1, Telemedicine=2, HomeVisit=3, FollowUp=4,
    // Consultation=5, Procedure=6, Surgery=7
    const names: Record<number, string> = {
      1: 'كشف حضوري', 2: 'استشارة عن بُعد', 3: 'زيارة منزلية',
      4: 'متابعة', 5: 'استشارة طبية', 6: 'إجراء طبي', 7: 'جراحة',
    };
    return names[type ?? 0] ?? String(type ?? '');
  }

  getStatusName(status?: AppointmentStatus): string {
    // Backend enum: Scheduled=1, Confirmed=2, CheckedIn=3, InProgress=4,
    // Completed=5, Cancelled=6, NoShow=7, Rescheduled=8
    switch (status) {
      case AppointmentStatus._1: return 'مجدول';
      case AppointmentStatus._2: return 'مؤكد';
      case AppointmentStatus._3: return 'حضر بالانتظار';
      case AppointmentStatus._4: return 'قيد الكشف';
      case AppointmentStatus._5: return 'مكتمل';
      case AppointmentStatus._6: return 'ملغى';
      case AppointmentStatus._7: return 'لم يحضر';
      case AppointmentStatus._8: return 'معاد جدولته';
      default: return 'غير معروف';
    }
  }

  statusClass(status?: AppointmentStatus): string {
    switch (status) {
      case AppointmentStatus._1: return 'ds-pill bg-ds-st-sched-bg text-ds-st-sched-ink !text-xs !px-3 !py-1';
      case AppointmentStatus._2: return 'ds-pill bg-ds-st-sched-bg text-ds-st-sched-ink !text-xs !px-3 !py-1';
      case AppointmentStatus._3: return 'ds-pill bg-ds-st-wait-bg text-ds-st-wait-ink !text-xs !px-3 !py-1';
      case AppointmentStatus._4: return 'ds-pill bg-ds-st-clinic-bg text-ds-st-clinic-ink !text-xs !px-3 !py-1';
      case AppointmentStatus._5: return 'ds-pill bg-ds-st-done-bg text-ds-st-done-ink !text-xs !px-3 !py-1';
      case AppointmentStatus._6: return 'ds-pill bg-ds-st-muted-bg text-ds-st-muted-ink !text-xs !px-3 !py-1';
      case AppointmentStatus._7: return 'ds-pill bg-ds-st-late-bg text-ds-st-late-ink !text-xs !px-3 !py-1';
      case AppointmentStatus._8: return 'ds-pill bg-ds-st-muted-bg text-ds-st-muted-ink !text-xs !px-3 !py-1';
      default: return 'ds-pill bg-ds-st-muted-bg text-ds-st-muted-ink !text-xs !px-3 !py-1';
    }
  }
}
