import { Component, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { firstValueFrom } from 'rxjs';
import {
  ClinicalVisitsClient,
  AddReferralCommand,
  MedicalSpecialty,
  ReferralUrgency,
} from '../../../../core/api/mediqueue-api';
import { ApiErrorHandlerService } from '../../../../core/services/api-error-handler.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { LoadingSkeletonComponent } from '../../../../shared/components/loading-skeleton/loading-skeleton.component';

@Component({
  selector: 'app-referrals-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, EmptyStateComponent, LoadingSkeletonComponent],
  template: `
    <div class="space-y-6 font-cairo" dir="rtl">
      <div class="flex items-center justify-between">
        <h3 class="text-white font-black text-base flex items-center gap-2">
          <lucide-icon name="arrow-right-from-line" class="text-amber-400" [size]="18"/>
          التحويلات والإحالات الطبية
        </h3>
        @if (!readonly) {
          <button (click)="isAdding.set(!isAdding())"
                  class="btn-primary text-sm flex items-center gap-2 px-4 py-2">
            <lucide-icon name="plus" [size]="14"/>
            إضافة إحالة طبية
          </button>
        }
      </div>

      @if (isLoading()) {
        <app-loading-skeleton type="table" [count]="3"/>
      } @else if (items().length === 0 && !isAdding()) {
        <app-empty-state icon="arrow-right-from-line" title="لا توجد إحالات"
                         description="لم يتم إنشاء أي تحويلات لتخصصات أخرى من هذه الزيارة."/>
      } @else {
        @if (isAdding()) {
          <div class="bg-[#09152C] border border-white/10 rounded-2xl p-6 border-r-4 border-r-amber-500 space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="mq-label">التخصص المحال إليه</label>
                <select [(ngModel)]="form.specialty" class="mq-input mq-select bg-[#060D1A]">
                  <option [value]="MS._1">قلب وأوعية دموية</option>
                  <option [value]="MS._2">مخ وأعصاب</option>
                  <option [value]="MS._3">عظام ومفاصل</option>
                  <option [value]="MS._4">جلدية</option>
                  <option [value]="MS._5">عيون ورمد</option>
                  <option [value]="MS._6">أنف وأذن وحنجرة</option>
                  <option [value]="MS._7">طب نفسي</option>
                  <option [value]="MS._8">أورام</option>
                  <option [value]="MS._9">أخرى</option>
                </select>
              </div>
              <div class="space-y-1.5">
                <label class="mq-label">اسم الطبيب المحال إليه</label>
                <input type="text" [(ngModel)]="form.doctorName" class="mq-input" placeholder="اختياري"/>
              </div>
            </div>
            <div class="space-y-1.5">
              <label class="mq-label">سبب الإحالة <span class="text-rose-400">*</span></label>
              <textarea [(ngModel)]="form.reason" class="mq-input" rows="2" placeholder="اكتب السبب السريري للتحويل..."></textarea>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="mq-label">درجة الاستعجال</label>
                <select [(ngModel)]="form.urgency" class="mq-input mq-select bg-[#060D1A]">
                  <option [value]="RU._1">عادي (Routine)</option>
                  <option [value]="RU._2">عاجل (Urgent)</option>
                  <option [value]="RU._3">طارئ (Emergency)</option>
                </select>
              </div>
              <div class="space-y-1.5">
                <label class="mq-label">ملاحظات إضافية</label>
                <input type="text" [(ngModel)]="form.notes" class="mq-input" placeholder="اختياري"/>
              </div>
            </div>
            <div class="flex items-center gap-3 pt-2">
              <button (click)="confirmAdd()" [disabled]="!form.reason.trim()"
                      class="btn-primary px-5 py-2.5 text-sm">حفظ الإحالة</button>
              <button (click)="cancelAdd()" class="btn-ghost px-5 py-2.5 text-sm">إلغاء</button>
            </div>
          </div>
        }

        <div class="space-y-3">
          @for (item of items(); track item.id) {
            <div class="flex items-center justify-between p-4 bg-[#09152C] border border-white/10 rounded-2xl border-r-4 border-r-amber-500/60 list-item">
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-3">
                  <span class="text-white font-bold text-sm">{{ item.referredToSpecialty }}</span>
                  <span [class]="statusBadge(item.status)">{{ item.status === 'Completed' ? 'مكتمل' : item.status === 'Accepted' ? 'مقبول' : item.status === 'Declined' ? 'مرفوض' : 'قيد الانتظار' }}</span>
                </div>
                <p class="text-slate-300 text-xs mt-1">{{ item.reason }}</p>
                @if (item.urgency) {
                  <span class="text-slate-400 text-[10px] mt-1 block">
                    الأولوية: {{ item.urgency }} @if (item.notes) { — {{ item.notes }} }
                  </span>
                }
              </div>
              <div class="flex-shrink-0 mr-4">
                <button (click)="printReferral(item)"
                        class="btn-ghost text-xs px-3 py-1.5 text-teal-400 hover:text-white">
                  طباعة خطاب التحويل
                </button>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class ReferralsTabComponent {
  @Input({ required: true }) visitId!: string;
  @Input() readonly = false;
  @Input() set visitData(v: any) { if (v) this.loadFromVisit(v); }

  readonly MS = MedicalSpecialty;
  readonly RU = ReferralUrgency;

  private readonly client = inject(ClinicalVisitsClient);
  private readonly apiErrorHandler = inject(ApiErrorHandlerService);
  private readonly notify = inject(NotificationService);

  items = signal<any[]>([]);
  isLoading = signal(false);
  isAdding = signal(false);

  form = { specialty: this.MS._1, doctorName: '', reason: '', urgency: this.RU._1, notes: '' };

  statusBadge(status: string): string {
    switch (status?.toLowerCase()) {
      case 'accepted':   return 'badge badge-success text-xs';
      case 'completed':  return 'badge badge-teal text-xs';
      case 'declined':   return 'badge badge-danger text-xs';
      default:           return 'badge badge-warning text-xs';
    }
  }

  loadFromVisit(visit: any) {
    this.items.set(visit?.referrals ?? []);
  }

  cancelAdd() {
    this.isAdding.set(false);
    this.form = { specialty: this.MS._1, doctorName: '', reason: '', urgency: this.RU._1, notes: '' };
  }

  async confirmAdd() {
    if (!this.form.reason.trim()) return;
    this.isLoading.set(true);
    try {
      const command = new AddReferralCommand({
        visitId: this.visitId,
        referredToSpecialty: this.form.specialty,
        reason: this.form.reason,
        urgency: this.form.urgency,
        notes: this.form.notes || undefined,
      });
      await firstValueFrom(this.client.referrals(this.visitId, command));
      this.notify.success('تم تسجيل الإحالة الطبية بنجاح');
      this.cancelAdd();
    } catch (err) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isLoading.set(false);
    }
  }

  printReferral(item: any) {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <html dir="rtl" lang="ar"><head><title>خطاب إحالة طبية — MediQueue</title>
      <style>
        body { font-family: 'Cairo', 'Segoe UI', Tahoma, sans-serif; padding: 40px; max-width: 700px; margin: auto; line-height: 1.7; color: #0f172a; }
        h1 { font-size: 20px; border-bottom: 3px solid #0D9488; padding-bottom: 10px; color: #0D9488; }
        .letter-body { margin-top: 24px; }
        .letter-body p { margin: 10px 0; }
        @media print { body { padding: 20px; } }
      </style></head><body>
      <h1>عيادات MediQueue — خطاب إحالة وتحويل طبي</h1>
      <div class="letter-body">
        <p><strong>التخصص المحال إليه:</strong> ${item.referredToSpecialty || 'غير محدد'}</p>
        <p><strong>سبب الإحالة:</strong> ${item.reason || 'غير محدد'}</p>
        <p><strong>الأولوية:</strong> ${item.urgency || 'عادي'}</p>
        ${item.notes ? `<p><strong>ملاحظات الطبيب:</strong> ${item.notes}</p>` : ''}
        ${item.id ? `<p style="margin-top:24px;font-size:12px;color:#64748b;">مرجع الإحالة: ${item.id}</p>` : ''}
      </div>
      <p style="margin-top:40px;font-size:12px;color:#64748b;border-top:1px solid #cbd5e1;padding-top:8px;">
        موقّع إلكترونياً عبر منظومة MediQueue EMR
      </p>
      <script>window.print();window.close();</script>
      </body></html>
    `);
    printWindow.document.close();
  }
}
