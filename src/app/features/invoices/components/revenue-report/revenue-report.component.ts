import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { firstValueFrom } from 'rxjs';
import { InvoicesClient } from '../../../../core/api/mediqueue-api';
import { ApiErrorHandlerService } from '../../../../core/services/api-error-handler.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { InvoiceService } from '../../services/invoice.service';

@Component({
  selector: 'app-revenue-report',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="space-y-6" dir="rtl">
      <div class="max-w-5xl mx-auto space-y-6">

        <div class="page-header">
          <div>
            <button (click)="router.navigate(['/invoices'])"
                    class="flex items-center gap-2 text-ds-ink-2 hover:text-ds-primary text-sm font-medium transition-colors mb-3">
              <lucide-icon name="arrow-right" [size]="14"/>
              العودة للفواتير
            </button>
            <h1 class="page-title">تقرير الإيرادات</h1>
            <p class="page-sub">عرض مقاييس الإيرادات والاتجاهات</p>
          </div>
        </div>

        <!-- نطاق التاريخ -->
        <div class="mq-card p-6">
          <div class="flex items-end gap-4 flex-wrap">
            <div class="space-y-1.5">
              <label class="mq-label">من</label>
              <input type="date" [ngModel]="dateFrom()" (ngModelChange)="dateFrom.set($event)"
                     dir="ltr" class="mq-input text-left tabular-nums [color-scheme:light]"/>
            </div>
            <div class="space-y-1.5">
              <label class="mq-label">إلى</label>
              <input type="date" [ngModel]="dateTo()" (ngModelChange)="dateTo.set($event)"
                     dir="ltr" class="mq-input text-left tabular-nums [color-scheme:light]"/>
            </div>
            <button (click)="generateReport()" [disabled]="isLoading()"
                    class="btn-primary px-6 py-2.5">
              @if (isLoading()) {
                <lucide-icon name="loader-circle" class="animate-spin" [size]="14"/>
              }
              <lucide-icon name="chart-column" [size]="14"/>
              إنشاء التقرير
            </button>
            @if (reportData()) {
              <button (click)="exportCSV()" class="btn-secondary px-4 py-2.5 text-sm">
                <lucide-icon name="download" [size]="14"/>
                تصدير CSV
              </button>
            }
          </div>
        </div>

        @if (isLoading()) {
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
            @for (i of [1,2,3,4]; track i) {
              <div class="h-28 rounded-2xl skeleton"></div>
            }
          </div>
        }

        @if (reportData()) {
          <!-- بطاقات المؤشرات -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="mq-card p-5 border-r-4 border-r-ds-st-done-ink">
              <p class="text-ds-ink-3 text-xs font-semibold mb-1">إجمالي الإيرادات</p>
              <p class="f-num text-ds-st-done-ink tabular-nums"><bdi>{{ (reportData()!.totalRevenue ?? 0).toLocaleString('en-US') }}</bdi> ج.م</p>
            </div>
            <div class="mq-card p-5 border-r-4 border-r-ds-primary">
              <p class="text-ds-ink-3 text-xs font-semibold mb-1">المحصّل</p>
              <p class="f-num text-ds-primary tabular-nums"><bdi>{{ (reportData()!.collectedRevenue ?? 0).toLocaleString('en-US') }}</bdi> ج.م</p>
            </div>
            <div class="mq-card p-5 border-r-4 border-r-ds-st-wait-ink">
              <p class="text-ds-ink-3 text-xs font-semibold mb-1">المتبقي</p>
              <p class="f-num text-ds-st-wait-ink tabular-nums"><bdi>{{ (reportData()!.outstandingRevenue ?? 0).toLocaleString('en-US') }}</bdi> ج.م</p>
            </div>
            <div class="mq-card p-5 border-r-4 border-r-ds-st-part-ink">
              <p class="text-ds-ink-3 text-xs font-semibold mb-1">عدد الفواتير</p>
              <p class="f-num text-ds-ink tabular-nums"><bdi>{{ reportData()!.invoiceCount ?? 0 }}</bdi></p>
            </div>
          </div>

          <!-- التفصيل اليومي -->
          @if ((reportData()!.dailyRevenue ?? []).length > 0) {
            <div class="mq-card p-6">
              <h3 class="text-ds-ink font-semibold mb-4">التفصيل اليومي للإيرادات</h3>
              <div class="mq-table-wrapper">
                <table class="mq-table">
                  <thead>
                    <tr>
                      <th class="mq-th text-right">التاريخ</th>
                      <th class="mq-th text-left">المبلغ</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (d of reportData()!.dailyRevenue!; track $index) {
                      <tr class="mq-tr !cursor-default">
                        <td class="mq-td text-ds-ink text-sm text-right tabular-nums" dir="ltr"><bdi>{{ d.date | date:'MMM d, y' }}</bdi></td>
                        <td class="mq-td text-left font-mono text-ds-ink font-semibold tabular-nums">
                          <bdi>{{ (d.amount ?? 0).toLocaleString('en-US') }}</bdi> ج.م
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          }
        }

        @if (!isLoading() && !reportData()) {
          <div class="empty-state mq-card py-16">
            <div class="empty-icon">
              <lucide-icon name="chart-column" [size]="30"/>
            </div>
            <p class="empty-title">اختر نطاق تاريخ وأنشئ التقرير</p>
          </div>
        }
      </div>
    </div>
  `,
})
export class RevenueReportComponent {
  private readonly invoicesClient = inject(InvoicesClient);
  private readonly invoiceService = inject(InvoiceService);
  private readonly apiErrorHandler = inject(ApiErrorHandlerService);
  private readonly notify = inject(NotificationService);
  readonly router = inject(Router);

  reportData = signal<any | null>(null);
  dateFrom = signal<string>('');
  dateTo = signal<string>('');
  isLoading = signal(false);

  constructor() {
    const now = new Date();
    this.dateTo.set(now.toISOString().substring(0, 10));
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    this.dateFrom.set(firstDay.toISOString().substring(0, 10));
  }

  async generateReport() {
    if (!this.dateFrom() || !this.dateTo()) {
      this.notify.warning('يرجى تحديد تاريخ البداية والنهاية.');
      return;
    }
    this.isLoading.set(true);
    try {
      const from = new Date(this.dateFrom());
      const to = new Date(this.dateTo());
      const result = await firstValueFrom(this.invoicesClient.revenueReport2(from, to));
      this.reportData.set(result as any);
    } catch (err) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isLoading.set(false);
    }
  }

  exportCSV() {
    const data = this.reportData();
    if (!data) {
      this.notify.warning('لا توجد بيانات تقرير لتصديرها.');
      return;
    }
    const csv = this.invoiceService.generateRevenueCSV(data);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `revenue-report-${this.dateFrom()}-${this.dateTo()}.csv`;
    link.click();
    this.notify.success('تم تصدير ملف CSV بنجاح.');
  }
}
