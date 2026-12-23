import { Component, inject, signal, computed, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { LucideAngularModule } from 'lucide-angular';
import { AppointmentsClient, ClinicalVisitsClient, AppointmentListItemDto } from '../../../core/api/mediqueue-api';
import { AuthService } from '../../../core/auth/auth.service';
import { SignalRService } from '../../../core/services/signalr.service';
import { ApiErrorHandlerService } from '../../../core/services/api-error-handler.service';
import { pageEnter, listStagger } from '../../../shared/animations/page-animations';

@Component({
  selector: 'app-my-queue',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  animations: [pageEnter, listStagger],
  templateUrl: './my-queue.component.html',
})
export class MyQueueComponent implements OnInit {
  private readonly appointmentsClient = inject(AppointmentsClient);
  private readonly visitsClient = inject(ClinicalVisitsClient);
  private readonly apiErrorHandler = inject(ApiErrorHandlerService);
  readonly auth = inject(AuthService);
  readonly signalr = inject(SignalRService);
  private readonly router = inject(Router);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly queueWarning = signal<string | null>(null);
  readonly appointments = signal<AppointmentListItemDto[]>([]);

  readonly waitingCount = computed(() => this.appointments().length);

  readonly checkedInCount = computed(() =>
    this.appointments().filter(a => String(a.status) === '3' || String(a.status) === 'CheckedIn').length
  );

  readonly inProgressCount = computed(() =>
    this.appointments().filter(a => String(a.status) === '4' || String(a.status) === 'InProgress' || String(a.status) === 'InSession').length
  );

  readonly completedCount = computed(() =>
    this.appointments().filter(a => String(a.status) === '5' || String(a.status) === 'Completed').length
  );

  readonly inProgressAppt = computed(() =>
    this.appointments().find(a => String(a.status) === '4' || String(a.status) === 'InProgress' || String(a.status) === 'InSession') ?? null
  );

  readonly nextPatient = computed(() =>
    this.appointments().find(a => this.isStartable(a.status)) ?? null
  );

  constructor() {
    // Automatically reload queue when real-time appointments or slot events occur
    effect(() => {
      const slot = this.signalr.onSlotUpdated();
      const appt = this.signalr.onAppointmentChanged();
      if (slot || appt) {
        this.load();
      }
    });
  }

  todayLabel(): string {
    return new Date().toLocaleDateString('ar-EG', { weekday: 'long', month: 'long', day: 'numeric' });
  }

  async ngOnInit() {
    await this.load();
  }

  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    this.queueWarning.set(null);
    try {
      const doctorId = this.auth.currentUser()?.doctorId;
      if (!doctorId) {
        this.queueWarning.set(
          'حسابك غير مرتبط بملف طبيب حالياً. يرجى التواصل مع مدير العيادة لربط الحساب.'
        );
        this.appointments.set([]);
        return;
      }

      const list = await firstValueFrom(this.appointmentsClient.today(doctorId));
      this.appointments.set(list ?? []);
    } catch (err) {
      this.apiErrorHandler.handle(err);
      this.error.set('تعذر تحميل قائمة انتظار اليوم. يرجى المحاولة مرة أخرى.');
    } finally {
      this.loading.set(false);
    }
  }

  async startVisit(appt: AppointmentListItemDto): Promise<void> {
    if (!appt.id) return;
    try {
      // Lifecycle: CheckedIn(3) → PUT /start → InProgress(4) + the backend
      // creates the clinical visit.
      if (String(appt.status) === '3' || String(appt.status) === 'CheckedIn') {
        try {
          await firstValueFrom(this.appointmentsClient.start(appt.id));
        } catch (startErr: any) {
          this.apiErrorHandler.handle(startErr);
          return;
        }
      }
      const visit = await firstValueFrom(this.visitsClient.appointment(appt.id));
      if (visit && visit.id) {
        void this.router.navigate(['/clinical-visits', visit.id]);
      } else {
        await this.load();
      }
    } catch (err) {
      this.apiErrorHandler.handle(err);
    }
  }

  /** CheckedIn(3) — the doctor may start the visit. */
  isStartable(status: any): boolean {
    return String(status) === '3' || String(status) === 'CheckedIn';
  }

  /** InProgress(4) — visit already running, "Continue" instead of "Start". */
  isContinuing(status: any): boolean {
    return String(status) === '4' || String(status) === 'InProgress' || String(status) === 'InSession';
  }

  getTypeLabel(type: any): string {
    const t = String(type ?? '');
    const map: Record<string, string> = {
      '1': 'كشف جديد', 'FirstVisit': 'كشف جديد', 'Initial': 'كشف جديد',
      '2': 'متابعة / استشارة', 'FollowUp': 'متابعة / استشارة',
      '3': 'طوارئ', 'Emergency': 'طوارئ',
      '4': 'استشارة فيديو', 'Telehealth': 'استشارة فيديو',
      'WalkIn': 'حضور مباشر',
    };
    return map[t] ?? (t || 'كشف طبي');
  }

  getStatusLabel(status: any): string {
    // Backend enum: Scheduled=1, Confirmed=2, CheckedIn=3, InProgress=4,
    // Completed=5, Cancelled=6, NoShow=7, Rescheduled=8.
    const s = String(status);
    const map: Record<string, string> = {
      '1': 'مجدول', 'Scheduled': 'مجدول',
      '2': 'مؤكد', 'Confirmed': 'مؤكد',
      '3': 'حاضر في الانتظار', 'CheckedIn': 'حاضر في الانتظار',
      '4': 'في غرفة الكشف الآن', 'InProgress': 'في غرفة الكشف الآن', 'InSession': 'في غرفة الكشف الآن',
      '5': 'مكتمل', 'Completed': 'مكتمل',
      '6': 'ملغي', 'Cancelled': 'ملغي',
      '7': 'لم يحضر', 'NoShow': 'لم يحضر',
      '8': 'أُعيد جدولته', 'Rescheduled': 'أُعيد جدولته',
    };
    return map[s] ?? s ?? 'مجدول';
  }

  getStatusBadgeClass(status: any): string {
    const s = String(status);
    if (s === '2' || s === 'Confirmed' || s === '1' || s === 'Scheduled') return 'badge-info';
    if (s === '3' || s === 'CheckedIn') return 'badge-warning';
    if (s === '4' || s === 'InProgress' || s === 'InSession') return 'badge-teal';
    if (s === '5' || s === 'Completed') return 'badge-success';
    if (s === '6' || s === 'Cancelled') return 'badge-neutral';
    if (s === '7' || s === 'NoShow') return 'badge-danger';
    return 'badge-info';
  }
}
