import { Component, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { firstValueFrom } from 'rxjs';
import {
  ClinicalVisitsClient,
  AddImagingRequestCommand,
} from '../../../../core/api/mediqueue-api';
import { ApiErrorHandlerService } from '../../../../core/services/api-error-handler.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { LoadingSkeletonComponent } from '../../../../shared/components/loading-skeleton/loading-skeleton.component';

@Component({
  selector: 'app-imaging-requests-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, EmptyStateComponent, LoadingSkeletonComponent],
  template: `
    <div class="space-y-5" dir="rtl">
      <div class="flex items-center justify-between">
        <h3 class="text-ds-ink font-semibold text-base flex items-center gap-2">
          <lucide-icon name="scan" class="text-ds-st-sched-ink" [size]="18"/>
          طلبات الأشعة والتصوير الطبي
        </h3>
        @if (!readonly) {
          <button (click)="isAdding.set(!isAdding())"
                  class="btn-primary text-xs px-4 py-2">
            <lucide-icon name="plus" [size]="14"/>
            طلب أشعة جديدة
          </button>
        }
      </div>

      @if (isLoading()) {
        <app-loading-skeleton type="table" [count]="3"/>
      } @else if (items().length === 0 && !isAdding()) {
        <app-empty-state icon="scan" title="لا توجد طلبات أشعة"
                         description="لم يتم طلب أي فحوصات تصوير طبي لهذه الزيارة."/>
      } @else {
        @if (isAdding()) {
          <div class="mq-card p-6 border-r-4 border-r-ds-st-sched-ink space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="mq-label">نوع الأشعة</label>
                <select [(ngModel)]="form.imagingType" class="mq-select">
                  <option value="X-Ray">أشعة سينية (X-Ray)</option>
                  <option value="CT Scan">أشعة مقطعية (CT Scan)</option>
                  <option value="MRI">رنين مغناطيسي (MRI)</option>
                  <option value="Ultrasound">سونار / موجات فوق صوتية</option>
                  <option value="PET Scan">مسح ذري (PET Scan)</option>
                  <option value="Other">أخرى</option>
                </select>
              </div>
              <div class="space-y-1.5">
                <label class="mq-label">الجزء المطلوب فحصه <span class="text-ds-st-late-ink">*</span></label>
                <input type="text" [(ngModel)]="form.bodyPart" class="mq-input" placeholder="مثال: الصدر، الفقرات القطنية"/>
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="mq-label">درجة الاستعجال</label>
                <select [(ngModel)]="form.urgency" class="mq-select">
                  <option value="Routine">عادي (Routine)</option>
                  <option value="Urgent">عاجل (Urgent)</option>
                  <option value="STAT">فوري طارئ (STAT)</option>
                </select>
              </div>
              <div class="flex items-end pb-2">
                <label class="flex items-center gap-2 text-sm text-ds-ink-2 cursor-pointer">
                  <input type="checkbox" [(ngModel)]="form.contrastRequired"
                         class="w-4 h-4 rounded accent-ds-primary"/>
                  يتطلب صبغة (Contrast)
                </label>
              </div>
            </div>
            <div class="space-y-1.5">
              <label class="mq-label">الدواعي السريرية <span class="text-ds-st-late-ink">*</span></label>
              <textarea [(ngModel)]="form.clinicalIndication" class="mq-textarea" rows="2"
                        placeholder="السبب الطبي لطلب الأشعة..."></textarea>
            </div>
            <div class="flex items-center gap-3 pt-2">
              <button (click)="confirmAdd()" [disabled]="!form.bodyPart.trim() || !form.clinicalIndication.trim()"
                      class="btn-primary px-5 py-2 text-xs">حفظ الطلب</button>
              <button (click)="cancelAdd()" class="btn-ghost px-5 py-2 text-xs">إلغاء</button>
            </div>
          </div>
        }

        <div class="space-y-3">
          @for (item of items(); track item.id) {
            <div class="flex items-center justify-between p-4 mq-card border-r-4 border-r-ds-st-sched-ink/70 list-item">
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-3 flex-wrap">
                  <span class="text-ds-ink font-semibold text-sm">{{ item.imagingType }}</span>
                  <span class="text-ds-ink-2 text-xs">— {{ item.bodyPart }}</span>
                  <span [class]="statusBadge(item.status)">{{ item.status === 'Completed' ? 'مكتمل' : item.status === 'Cancelled' ? 'ملغي' : 'قيد الانتظار' }}</span>
                </div>
                @if (item.instructions) {
                  <p class="text-ds-ink-2 text-xs mt-1">{{ item.instructions }}</p>
                }
                <span class="text-ds-ink-3 text-xs mt-1 block tabular-nums" dir="ltr">
                  <bdi>{{ item.requestedAt | date:'MMM d, y, h:mm a' }}</bdi>
                </span>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class ImagingRequestsTabComponent {
  @Input({ required: true }) visitId!: string;
  @Input() readonly = false;
  @Input() set visitData(v: any) { if (v) this.loadFromVisit(v); }

  private readonly client = inject(ClinicalVisitsClient);
  private readonly apiErrorHandler = inject(ApiErrorHandlerService);
  private readonly notify = inject(NotificationService);

  items = signal<any[]>([]);
  isLoading = signal(false);
  isAdding = signal(false);

  form = { imagingType: 'X-Ray', bodyPart: '', urgency: 'Routine', clinicalIndication: '', contrastRequired: false };

  statusBadge(status: string): string {
    switch (status?.toLowerCase()) {
      case 'completed': return 'badge badge-success text-xs';
      case 'cancelled': return 'badge badge-gray text-xs';
      default: return 'badge badge-warning text-xs';
    }
  }

  loadFromVisit(visit: any) {
    this.items.set(visit?.imagingRequests ?? []);
  }

  cancelAdd() {
    this.isAdding.set(false);
    this.form = { imagingType: 'X-Ray', bodyPart: '', urgency: 'Routine', clinicalIndication: '', contrastRequired: false };
  }

  async confirmAdd() {
    if (!this.form.bodyPart.trim() || !this.form.clinicalIndication.trim()) return;
    this.isLoading.set(true);
    try {
      const command = new AddImagingRequestCommand({
        visitId: this.visitId,
        imagingType: this.form.imagingType,
        bodyPart: this.form.bodyPart,
        instructions: this.form.clinicalIndication + (this.form.contrastRequired ? ' (بالصبغة)' : ''),
      });
      await firstValueFrom(this.client.imagingRequests(this.visitId, command));
      this.notify.success('تم إرسال طلب الأشعة بنجاح');
      this.cancelAdd();
    } catch (err) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isLoading.set(false);
    }
  }
}
