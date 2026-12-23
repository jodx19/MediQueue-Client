import { Component, Input, Output, EventEmitter, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { firstValueFrom } from 'rxjs';
import {
  ClinicalVisitsClient,
  AddProcedureCommand,
} from '../../../../core/api/mediqueue-api';
import { ApiErrorHandlerService } from '../../../../core/services/api-error-handler.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { LoadingSkeletonComponent } from '../../../../shared/components/loading-skeleton/loading-skeleton.component';

@Component({
  selector: 'app-procedures-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, EmptyStateComponent, LoadingSkeletonComponent],
  template: `
    <div class="space-y-5" dir="rtl">
      <div class="flex items-center justify-between">
        <h3 class="text-ds-ink font-semibold text-base flex items-center gap-2">
          <lucide-icon name="syringe" class="text-ds-st-late-ink" [size]="18"/>
          الإجراءات والتدخلات الطبية
        </h3>
        @if (!readonly) {
          <button (click)="isAdding.set(!isAdding())"
                  class="btn-primary text-xs px-4 py-2">
            <lucide-icon name="plus" [size]="14"/>
            إضافة إجراء طبي
          </button>
        }
      </div>

      @if (isLoading()) {
        <app-loading-skeleton type="table" [count]="3"/>
      } @else if (items().length === 0 && !isAdding()) {
        <app-empty-state icon="syringe" title="لا توجد إجراءات مسجلة"
                         description="لم يتم تسجيل أي إجراءات طبية في هذه الزيارة."/>
      } @else {
        @if (isAdding()) {
          <div class="mq-card p-6 border-r-4 border-r-ds-st-late-ink space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="mq-label">اسم الإجراء <span class="text-ds-st-late-ink">*</span></label>
                <input type="text" [(ngModel)]="form.name" class="mq-input" placeholder="مثال: تنظيف وتضميد جرح"/>
              </div>
              <div class="space-y-1.5">
                <label class="mq-label">كود CPT</label>
                <input type="text" [(ngModel)]="form.cptCode" dir="ltr" class="mq-input font-mono text-left" placeholder="11042"/>
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="mq-label">التفاصيل والوصف</label>
                <textarea [(ngModel)]="form.description" class="mq-textarea" rows="2" placeholder="تفاصيل الإجراء الطبي..."></textarea>
              </div>
              <div class="space-y-1.5">
                <label class="mq-label">المدة (بالدقائق)</label>
                <input type="number" [(ngModel)]="form.durationMinutes" dir="ltr" class="mq-input text-left tabular-nums" placeholder="30"/>
              </div>
            </div>
            <div class="flex items-center gap-3 pt-2">
              <button (click)="confirmAdd()" [disabled]="!form.name.trim()"
                      class="btn-primary px-5 py-2 text-xs">حفظ الإجراء</button>
              <button (click)="cancelAdd()" class="btn-ghost px-5 py-2 text-xs">إلغاء</button>
            </div>
          </div>
        }

        <div class="space-y-3">
          @for (item of items(); track item.id) {
            <div class="flex items-center justify-between p-4 mq-card border-r-4 border-r-ds-st-late-ink/70 list-item">
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-3">
                  @if (item.cptCode) {
                    <span class="font-mono text-ds-st-late-ink text-xs font-semibold px-2.5 py-0.5 rounded-md bg-ds-st-late-bg tabular-nums" dir="ltr"><bdi>{{ item.cptCode }}</bdi></span>
                  }
                  <span class="text-ds-ink font-semibold text-sm">{{ item.description }}</span>
                </div>
                @if (item.fee) {
                  <span class="text-ds-ink-2 text-xs mt-1 block tabular-nums">الرسوم: <bdi>{{ item.fee }}</bdi> ج.م</span>
                }
              </div>
              <div class="flex items-center gap-2 flex-shrink-0 mr-4">
                <button (click)="addToInvoice.emit(item)"
                        class="btn-ghost !text-xs !px-3 !py-1.5 !text-ds-primary">
                  إضافة للفاتورة
                </button>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class ProceduresTabComponent {
  @Input({ required: true }) visitId!: string;
  @Input() readonly = false;
  @Input() set visitData(v: any) { if (v) this.loadFromVisit(v); }
  @Output() addToInvoice = new EventEmitter<any>();

  private readonly client = inject(ClinicalVisitsClient);
  private readonly apiErrorHandler = inject(ApiErrorHandlerService);
  private readonly notify = inject(NotificationService);

  items = signal<any[]>([]);
  isLoading = signal(false);
  isAdding = signal(false);

  form = { name: '', cptCode: '', description: '', durationMinutes: 0 };

  loadFromVisit(visit: any) {
    this.items.set(visit?.procedures ?? []);
  }

  cancelAdd() {
    this.isAdding.set(false);
    this.form = { name: '', cptCode: '', description: '', durationMinutes: 0 };
  }

  async confirmAdd() {
    if (!this.form.name.trim()) return;
    this.isLoading.set(true);
    try {
      const command = new AddProcedureCommand({
        visitId: this.visitId,
        cptCode: this.form.cptCode || undefined,
        description: this.form.name + (this.form.description ? ': ' + this.form.description : ''),
        fee: 0,
      });
      await firstValueFrom(this.client.procedures(this.visitId, command));
      this.notify.success('تم تسجيل الإجراء الطبي بنجاح');
      this.cancelAdd();
    } catch (err) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isLoading.set(false);
    }
  }
}
