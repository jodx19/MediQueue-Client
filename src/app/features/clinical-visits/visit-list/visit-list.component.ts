import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ClinicalVisitsClient, AppointmentsClient } from '../../../core/api/mediqueue-api';
import { AuthService } from '../../../core/auth/auth.service';
import { firstValueFrom } from 'rxjs';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { LoadingSkeletonComponent } from '../../../shared/components/loading-skeleton/loading-skeleton.component';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { pageEnter } from '../../../shared/animations/page-animations';

export interface VisitItem {
  id: string;
  visitId?: string;
  patientName: string;
  patientMrn?: string;
  startedAt?: Date;
  chiefComplaint: string;
  status: string;
}

@Component({
  selector: 'app-visit-list',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, LoadingSkeletonComponent, BadgeComponent, EmptyStateComponent],
  animations: [pageEnter],
  template: `
    <div dir="rtl" class="font-cairo">
      <app-page-header title="الزيارات الطبية" subtitle="زياراتي مع المرضى اليوم" [hasActions]="false" />

      @if (isLoading()) {
        <app-loading-skeleton [count]="4" />
      } @else if (visits().length === 0) {
        <app-empty-state title="لا توجد زيارات" description="تُنشأ الزيارات عند بدء المواعيد المحجوزة." />
      } @else {
        <div class="visits-list" @pageEnter>
          @for (visit of visits(); track visit.id) {
            <div class="visit-card" (click)="open(visit)">
              <div class="visit-card__date">
                <span class="day">{{ visit.startedAt | date:'d' }}</span>
                <span class="month">{{ visit.startedAt | date:'MMM' }}</span>
              </div>
              <div class="visit-card__info">
                <div class="visit-patient">{{ visit.patientName }}</div>
                <div class="visit-reason">{{ visit.chiefComplaint }}</div>
              </div>
              <app-badge [label]="statusLabel(visit.status)" [variant]="statusVariant(visit.status)" />
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .visits-list { display: flex; flex-direction: column; gap: 12px; }
    .visit-card {
      display: flex; align-items: center; gap: 20px;
      background: #FFFFFF; border: 1px solid #E1E6E9;
      border-radius: 14px; padding: 16px 20px;
      cursor: pointer; transition: all 150ms; box-shadow: 0 1px 2px rgba(14,26,32,0.04);
    }
    .visit-card:hover { border-color: #0B6B5D; box-shadow: 0 4px 12px rgba(14,26,32,0.06); }
    .visit-card__date {
      display: flex; flex-direction: column; align-items: center;
      width: 48px; padding: 8px; background: #E6F2EF;
      border-radius: 10px; flex-shrink: 0; font-variant-numeric: tabular-nums;
    }
    .day { font-size: 22px; font-weight: 600; color: #0B6B5D; line-height: 1; }
    .month { font-size: 11px; color: #0B6B5D; font-weight: 600; }
    .visit-card__info { flex: 1; }
    .visit-patient { font-weight: 600; font-size: 15px; color: #0E1A20; }
    .visit-reason { font-size: 13px; color: #6B7A85; margin-top: 2px; }
  `],
})
export class VisitListComponent implements OnInit {
  private readonly visitsClient = inject(ClinicalVisitsClient);
  private readonly appointmentsClient = inject(AppointmentsClient);
  private readonly auth = inject(AuthService);
  readonly router = inject(Router);

  visits = signal<VisitItem[]>([]);
  isLoading = signal(true);

  async ngOnInit() {
    try {
      const doctorId = this.auth.currentUser()?.doctorId;
      const appts = await firstValueFrom(this.appointmentsClient.today(doctorId));
      const list: VisitItem[] = (appts ?? []).map(a => ({
        id: a.id ?? '',
        visitId: a.visitId,
        patientName: a.patientName ?? 'مريض',
        patientMrn: a.patientMrn,
        startedAt: a.scheduledAt,
        chiefComplaint: a.reason || 'استشارة طبية عامة',
        status: a.status ?? 'Scheduled'
      }));
      this.visits.set(list);
    } catch {
      this.visits.set([]);
    } finally {
      this.isLoading.set(false);
    }
  }

  async open(item: VisitItem) {
    if (item.visitId) {
      void this.router.navigate(['/clinical-visits', item.visitId]);
      return;
    }
    if (item.id) {
      try {
        const visit = await firstValueFrom(this.visitsClient.appointment(item.id));
        if (visit?.id) {
          void this.router.navigate(['/clinical-visits', visit.id]);
          return;
        }
      } catch {
        // Fallback
      }
      void this.router.navigate(['/appointments', item.id]);
    }
  }

  statusLabel(status: string | undefined): string {
    const map: Record<string, string> = {
      'Completed': 'مكتمل',
      'Finalized': 'معتمد',
      'InSession': 'قيد الكشف',
      'InProgress': 'قيد الكشف',
      'Cancelled': 'ملغى',
      'NoShow': 'لم يحضر',
      'CheckedIn': 'في الانتظار',
      'Scheduled': 'مجدول',
    };
    return map[status ?? ''] ?? (status || 'مجدول');
  }

  statusVariant(status: string | undefined): 'success' | 'warning' | 'danger' | 'info' | 'default' {
    const map: Record<string, any> = {
      'Completed': 'success', 'Finalized': 'success',
      'InSession': 'info', 'InProgress': 'info',
      'Cancelled': 'danger', 'NoShow': 'danger',
      'CheckedIn': 'warning', 'Scheduled': 'default'
    };
    return map[status ?? ''] ?? 'default';
  }
}
