import { Component, inject, OnInit, OnDestroy, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { firstValueFrom } from 'rxjs';
import { 
  DashboardClient, 
  AppointmentsClient, 
  ClinicStatsDto, 
  AppointmentListItemDto 
} from '../../core/api/mediqueue-api';
import { InteractiveTableComponent, TableColumn } from '../../shared/components/interactive-table/interactive-table.component';
import { ApiErrorHandlerService } from '../../core/services/api-error-handler.service';
import { SignalRService } from '../../core/services/signalr.service';
import { CurrencyEgpPipe } from '../../shared/pipes/currency-egp.pipe';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';

interface MetricStat {
  label: string;
  value: string | number;
  icon: string;
  color: string;
  glowColor: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, 
    LucideAngularModule, 
    InteractiveTableComponent, 
    CurrencyEgpPipe
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  animations: [
    trigger('dashboardEnter', [
      transition(':enter', [
        query('.stagger-item', [
          style({ opacity: 0, transform: 'translateY(20px)' }),
          stagger(100, [
            animate('500ms cubic-bezier(0.34, 1.56, 0.64, 1)', style({ opacity: 1, transform: 'translateY(0)' }))
          ])
        ], { optional: true })
      ])
    ])
  ]
})
export class DashboardComponent implements OnInit, OnDestroy {
  private readonly dashboardClient = inject(DashboardClient);
  private readonly appointmentsClient = inject(AppointmentsClient);
  private readonly apiErrorHandler = inject(ApiErrorHandlerService);
  private readonly signalRService = inject(SignalRService);
  private readonly router = inject(Router);

  // State Signals
  isLoading = signal(true);
  isLoadingAppointments = signal(true);
  stats = signal<ClinicStatsDto | null>(null);
  todayAppointments = signal<AppointmentListItemDto[]>([]);
  
  // Live revenue derived from real API stats — updated on InvoicePaid SignalR event
  readonly liveRevenue = computed(() => this.stats()?.revenueMonthToDate ?? 0);

  constructor() {
    // Listen for real-time InvoicePaid events to update dashboard stats
    effect(() => {
      const paidEvent = this.signalRService.onInvoicePaid();
      if (paidEvent) {
        // Automatically refresh stats + revenue chart when an invoice is paid
        this.refreshStats();
        this.loadRevenueChart();
      }
    });
  }

  // Revenue bars driven by REAL monthly revenue report data (daily totals),
  // normalized 0-100 relative to the peak day. No mock values.
  revenueBars = signal<number[]>([]);

  private async loadRevenueChart() {
    try {
      const now   = new Date();
      const first = new Date(now.getFullYear(), now.getMonth(), 1);
      const to    = new Date(now);
      to.setHours(23, 59, 59, 999);
      const report = await firstValueFrom(this.dashboardClient.revenueReport(first, to));
      const daily  = report?.dailyRevenue ?? [];
      const amounts = daily.map(d => Number(d.amount ?? 0));
      const max = Math.max(...amounts, 1); // avoid division by 0
      this.revenueBars.set(amounts.map(a => Math.max(4, Math.round((a / max) * 100))));
    } catch {
      // Chart stays empty rather than showing invented numbers
      this.revenueBars.set([]);
    }
  }
  
  appointmentColumns: TableColumn<AppointmentListItemDto>[] = [
    { key: 'patientName', header: 'Patient', type: 'text' },
    { key: 'scheduledAt', header: 'Time', type: 'date' },
    { key: 'status', header: 'Status', type: 'badge' },
    { key: 'actions', header: '', type: 'custom' }
  ];

  metricStats = computed((): MetricStat[] => {
    const s = this.stats();
    return [
      {
        label: 'Total Patients',
        value: (s?.totalPatients ?? 0).toLocaleString(),
        icon: 'users',
        color: '#2dd4bf',
        glowColor: 'rgba(45, 212, 191, 0.2)'
      },
      {
        label: 'Revenue (MTD)',
        value: `EGP ${(s?.revenueMonthToDate ?? 0).toLocaleString()}`,
        icon: 'banknote',
        color: '#fbbf24',
        glowColor: 'rgba(251, 191, 36, 0.2)'
      },
      {
        label: "Today's Queue",
        value: s?.appointmentsToday ?? 0,
        icon: 'calendar',
        color: '#818cf8',
        glowColor: 'rgba(129, 140, 248, 0.2)'
      },
      {
        label: 'Pending Billing',
        value: s?.pendingInvoices ?? 0,
        icon: 'receipt',
        color: '#f43f5e',
        glowColor: 'rgba(244, 63, 94, 0.2)'
      }
    ];
  });

  ngOnInit() {
    this.refreshStats();
    this.loadAppointments();
    this.loadRevenueChart();
  }

  ngOnDestroy() {
    // No interval to clean up — liveRevenue is now a computed signal from real stats
  }

  async refreshStats() {
    this.isLoading.set(true);
    try {
      const data = await firstValueFrom(this.dashboardClient.stats());
      this.stats.set(data ?? null);
    } catch (err) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isLoading.set(false);
    }
  }

  async loadAppointments() {
    this.isLoadingAppointments.set(true);
    try {
      const data = await firstValueFrom(this.appointmentsClient.today());
      this.todayAppointments.set(data?.slice(0, 6) ?? []);
    } catch (err) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isLoadingAppointments.set(false);
    }
  }

  navigate(path: string) {
    this.router.navigate([path]);
  }

  onAppointmentClick(appointment: AppointmentListItemDto) {
    this.router.navigate(['/appointments', appointment.id]);
  }
}
