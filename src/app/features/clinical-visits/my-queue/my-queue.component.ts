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
  private readonly auth = inject(AuthService);
  private readonly signalr = inject(SignalRService);
  private readonly router = inject(Router);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly queueWarning = signal<string | null>(null);
  readonly appointments = signal<AppointmentListItemDto[]>([]);

  readonly waitingCount = computed(() => this.appointments().length);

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
    return new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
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
          'Doctor profile not linked to your account. Contact your administrator.'
        );
        this.appointments.set([]);
        return;
      }

      const list = await firstValueFrom(this.appointmentsClient.today(doctorId));
      this.appointments.set(list ?? []);
    } catch (err) {
      this.apiErrorHandler.handle(err);
      this.error.set('Failed to load queue');
    } finally {
      this.loading.set(false);
    }
  }

  async startVisit(appt: AppointmentListItemDto): Promise<void> {
    if (!appt.id) return;
    try {
      // Lifecycle: CheckedIn(3) → PUT /start → InProgress(4) + the backend
      // creates the clinical visit. Previously this only tried to OPEN an
      // existing visit, so it died with a 404 on every first "Start visit".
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
    return String(status) === '4' || String(status) === 'InProgress';
  }

  getStatusLabel(status: any): string {
    // Backend enum: Scheduled=1, Confirmed=2, CheckedIn=3, InProgress=4,
    // Completed=5, Cancelled=6, NoShow=7, Rescheduled=8. The list endpoint
    // sends strings ("Scheduled"/"CheckedIn") — accept both shapes.
    const s = String(status);
    const map: Record<string, string> = {
      '1': 'Scheduled', 'Scheduled': 'Scheduled',
      '2': 'Confirmed', 'Confirmed': 'Confirmed',
      '3': 'Checked In', 'CheckedIn': 'Checked In',
      '4': 'In Session', 'InProgress': 'In Session',
      '5': 'Completed', 'Completed': 'Completed',
      '6': 'Cancelled', 'Cancelled': 'Cancelled',
      '7': 'No Show', 'NoShow': 'No Show',
      '8': 'Rescheduled', 'Rescheduled': 'Rescheduled',
    };
    return map[s] ?? s ?? 'Scheduled';
  }

  getStatusBadgeClass(status: any): string {
    const s = String(status);
    if (s === '2' || s === 'Confirmed') return 'badge-info';
    if (s === '3' || s === 'CheckedIn') return 'badge-warning';
    if (s === '4' || s === 'InProgress') return 'badge-info animate-pulse';
    if (s === '5' || s === 'Completed') return 'badge-success';
    if (s === '6' || s === 'Cancelled' || s === '7' || s === 'NoShow') return 'badge-danger';
    return 'badge-info';
  }
}
