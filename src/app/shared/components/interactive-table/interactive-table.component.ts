import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface TableColumn<T> {
  key: keyof T | 'actions';
  header: string;
  type?: 'text' | 'number' | 'currency' | 'date' | 'badge' | 'custom';
}

@Component({
  selector: 'app-interactive-table',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mq-table-wrapper" dir="rtl">
      <table class="mq-table w-full">
        <thead>
          <tr>
            @for (col of columns(); track col.key) {
              <th class="mq-th text-right" [ngClass]="{'text-left': col.type === 'currency' || col.type === 'number'}">
                {{ col.header }}
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @if (loading()) {
            @for (i of [1,2,3,4,5]; track i) {
              <tr>
                @for (col of columns(); track col.key) {
                  <td class="mq-td"><div class="skeleton h-4 w-24 rounded"></div></td>
                }
              </tr>
            }
          } @else if (data().length === 0) {
            <tr>
              <td [attr.colspan]="columns().length" class="mq-td text-center py-12 text-ds-ink-3 font-medium">
                لا توجد بيانات متاحة.
              </td>
            </tr>
          } @else {
            @for (row of data(); track $index) {
              <tr class="mq-tr" (click)="rowClick.emit(row)">
                @for (col of columns(); track col.key) {
                  <td class="mq-td" [ngClass]="{'text-left': col.type === 'currency' || col.type === 'number'}">
                    @if (col.type === 'currency') {
                      <span class="font-semibold text-ds-ink tabular-nums"><bdi>{{ getValue(row, col.key) | number:'1.2-2' }}</bdi> ج.م</span>
                    } @else if (col.type === 'badge') {
                      <span [ngClass]="getBadgeClass(getValue(row, col.key))">
                        <span class="ds-pill-dot bg-current"></span>
                        {{ getBadgeLabel(getValue(row, col.key)) }}
                      </span>
                    } @else if (col.type === 'date') {
                      <span class="text-ds-ink-2 tabular-nums" dir="ltr"><bdi>{{ getValue(row, col.key) | date:'dd/MM/yyyy' }}</bdi></span>
                    } @else if (col.key === 'actions') {
                      <div class="flex items-center justify-end gap-2 whitespace-nowrap min-w-[140px] flex-shrink-0" (click)="$event.stopPropagation()">
                        <button class="btn-ghost !text-ds-primary !py-1 !px-2.5 !text-xs whitespace-nowrap flex-shrink-0" (click)="actionClick.emit({action: 'view', row})">عرض</button>
                        <button class="btn-ghost !py-1 !px-2.5 !text-xs whitespace-nowrap flex-shrink-0" (click)="actionClick.emit({action: 'edit', row})">تعديل</button>
                      </div>
                    } @else {
                      <span class="text-ds-ink-2">{{ getValue(row, col.key) }}</span>
                    }
                  </td>
                }
              </tr>
            }
          }
        </tbody>
      </table>
    </div>
  `
})
export class InteractiveTableComponent<T> {
  data = input<T[]>([]);
  columns = input<TableColumn<T>[]>([]);
  loading = input<boolean>(false);

  rowClick = output<T>();
  actionClick = output<{ action: string, row: T }>();

  getValue(row: T, key: keyof T | 'actions'): any {
    if (key === 'actions') return null;
    return (row as any)[key];
  }

  getBadgeLabel(value: any): string {
    const s = String(value ?? '').trim();
    const map: Record<string, string> = {
      Scheduled: 'مجدول',
      Confirmed: 'مجدول',
      CheckedIn: 'في الانتظار',
      InProgress: 'داخل العيادة',
      InSession: 'داخل العيادة',
      'In Session': 'داخل العيادة',
      'In Progress': 'داخل العيادة',
      Completed: 'مكتمل',
      Cancelled: 'ملغي',
      NoShow: 'لم يحضر',
      Rescheduled: 'مجدول',
      Active: 'نشط',
      Inactive: 'غير نشط',
      Pending: 'مستحقة',
      Waiting: 'في الانتظار',
      Paid: 'مدفوعة',
      Draft: 'مسودة',
      Sent: 'مستحقة',
      PartiallyPaid: 'مدفوعة جزئياً',
      Overdue: 'متأخرة',
    };
    return map[s] ?? s;
  }

  getBadgeClass(value: any): string {
    const val = String(value ?? '').toLowerCase();
    if (val.includes('active') || val.includes('completed') || val === 'paid')
      return 'badge badge-success';
    if (val.includes('partial'))
      return 'badge badge-purple';
    if (val.includes('in session') || val.includes('in progress') || val.includes('inprogress') || val.includes('insession'))
      return 'badge badge-teal';
    if (val.includes('waiting') || val.includes('checkedin'))
      return 'badge badge-warning';
    if (val.includes('scheduled') || val.includes('confirmed') || val.includes('rescheduled') || val.includes('sent') || val.includes('pending'))
      return 'badge badge-info';
    if (val.includes('failed') || val.includes('overdue') || val.includes('noshow'))
      return 'badge badge-danger';
    return 'badge badge-neutral';
  }
}
