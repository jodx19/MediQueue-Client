import { Component, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { firstValueFrom } from 'rxjs';
import {
  ClinicalVisitsClient,
  AddDiagnosisCommand,
  DiagnosisType,
} from '../../../../core/api/mediqueue-api';
import { ApiErrorHandlerService } from '../../../../core/services/api-error-handler.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { LoadingSkeletonComponent } from '../../../../shared/components/loading-skeleton/loading-skeleton.component';

@Component({
  selector: 'app-diagnoses-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, EmptyStateComponent, LoadingSkeletonComponent],
  template: `
    <div class="space-y-5" dir="rtl">
      <div class="flex items-center justify-between">
        <h3 class="text-ds-ink font-semibold text-base flex items-center gap-2">
          <lucide-icon name="stethoscope" class="text-ds-st-part-ink" [size]="18"/>
          التشخيصات الطبية (ICD-10)
        </h3>
        @if (!readonly) {
          <button (click)="isAdding.set(!isAdding())"
                  class="btn-primary text-xs px-4 py-2">
            <lucide-icon name="plus" [size]="14"/>
            إضافة تشخيص
          </button>
        }
      </div>

      @if (isLoading()) {
        <app-loading-skeleton type="table" [count]="3"/>
      } @else if (diagnoses().length === 0 && !isAdding()) {
        <app-empty-state icon="stethoscope" title="لا توجد تشخيصات مسجلة"
                         description="أضف التشخيص الأول لهذه الزيارة."/>
      } @else {
        @if (isAdding()) {
          <div class="mq-card p-6 border-r-4 border-r-ds-st-part-ink space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div class="space-y-1.5">
                <label class="mq-label">كود ICD-10 <span class="text-ds-st-late-ink">*</span></label>
                <input type="text" [(ngModel)]="form.icdCode" dir="ltr" class="mq-input text-left font-mono" placeholder="R51.0"/>
              </div>
              <div class="space-y-1.5 sm:col-span-2">
                <label class="mq-label">وصف التشخيص <span class="text-ds-st-late-ink">*</span></label>
                <input type="text" [(ngModel)]="form.description" class="mq-input" placeholder="وصف التشخيص الطبي"/>
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="mq-label">النوع</label>
                <select [(ngModel)]="form.type" class="mq-select">
                  <option [value]="DT._1">أساسي</option>
                  <option [value]="DT._2">ثانوي</option>
                  <option [value]="DT._3">تفريقي</option>
                  <option [value]="DT._4">مضاعفات</option>
                  <option [value]="DT._5">أخرى</option>
                </select>
              </div>
              <div class="space-y-1.5">
                <label class="mq-label">ملاحظات</label>
                <input type="text" [(ngModel)]="form.notes" class="mq-input" placeholder="ملاحظات اختيارية"/>
              </div>
            </div>
            <div class="flex items-center gap-3 pt-2">
              <button (click)="confirmAdd()" [disabled]="!form.description.trim()"
                      class="btn-primary px-5 py-2 text-xs">حفظ</button>
              <button (click)="cancelAdd()" class="btn-ghost px-5 py-2 text-xs">إلغاء</button>
            </div>
          </div>
        }

        <div class="space-y-3">
          @for (d of diagnoses(); track d.id) {
            <div class="flex items-start justify-between p-4 mq-card border-r-4 border-r-ds-st-part-ink/70 list-item">
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-3 flex-wrap">
                  @if (d.icD10Code) {
                    <span class="font-mono text-ds-st-part-ink text-xs font-semibold px-2.5 py-0.5 rounded-md bg-ds-st-part-bg tabular-nums" dir="ltr"><bdi>{{ d.icD10Code }}</bdi></span>
                  }
                  <span class="text-ds-ink font-semibold text-sm">{{ d.codeDescription }}</span>
                </div>
                @if (d.type) {
                  <span class="text-ds-ink-3 text-xs mt-1 block">{{ typeLabel(d.type) }}</span>
                }
                @if (d.notes) {
                  <p class="text-ds-ink-2 text-xs mt-1">{{ d.notes }}</p>
                }
              </div>
              @if (!readonly && d.id) {
                <div class="flex-shrink-0 mr-4">
                  @if (deletingId() === d.id) {
                    <div class="flex items-center gap-2">
                      <span class="text-xs text-ds-st-late-ink font-semibold">تأكيد؟</span>
                      <button (click)="deleteDiagnosis(d.id!)" class="text-xs text-ds-st-late-ink hover:underline font-semibold">نعم</button>
                      <button (click)="deletingId.set(null)" class="text-xs text-ds-ink-3 hover:text-ds-ink">لا</button>
                    </div>
                  } @else {
                    <button (click)="deletingId.set(d.id!)"
                            class="text-ds-ink-3 hover:text-ds-st-late-ink transition-colors p-1">
                      <lucide-icon name="trash-2" [size]="14"/>
                    </button>
                  }
                </div>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class DiagnosesTabComponent {
  @Input({ required: true }) visitId!: string;
  @Input() readonly = false;
  @Input() set visitData(v: any) { if (v) this.loadFromVisit(v); }

  readonly DT = DiagnosisType;

  private readonly client = inject(ClinicalVisitsClient);
  private readonly apiErrorHandler = inject(ApiErrorHandlerService);
  private readonly notify = inject(NotificationService);

  diagnoses = signal<any[]>([]);
  isLoading = signal(false);
  isAdding = signal(false);
  deletingId = signal<string | null>(null);

  form = { icdCode: '', description: '', type: this.DT._1, notes: '' };

  loadFromVisit(visit: any) {
    this.diagnoses.set(visit?.diagnoses ?? []);
  }

  cancelAdd() {
    this.isAdding.set(false);
    this.form = { icdCode: '', description: '', type: this.DT._1, notes: '' };
  }

  typeLabel(t: any): string {
    const s = String(t ?? '');
    const map: Record<string, string> = {
      '1': 'أساسي', 'Primary': 'أساسي',
      '2': 'ثانوي', 'Secondary': 'ثانوي',
      '3': 'تفريقي', 'Differential': 'تفريقي',
      '4': 'مضاعفات', 'Complication': 'مضاعفات',
      '5': 'أخرى', 'Other': 'أخرى',
    };
    return map[s] ?? s;
  }

  async confirmAdd() {
    if (!this.form.description.trim()) return;
    // Backend requires a valid ICD-10 code (validator: ^[A-Z][0-9]{2}(\.[0-9A-Z]{1,4})?$)
    // — the UI field is not optional despite the old label.
    if (!/^[A-Z][0-9]{2}(\.[0-9A-Z]{1,4})?$/.test(this.form.icdCode.trim())) {
      this.notify.error('أدخل كود ICD-10 صالحاً (مثال: R51.0)');
      return;
    }
    this.isLoading.set(true);
    try {
      const command = new AddDiagnosisCommand({
        visitId: this.visitId,
        icD10Code: this.form.icdCode.trim(),
        codeDescription: this.form.description,
        diagnosisType: this.form.type,
        notes: this.form.notes || undefined,
      });
      await firstValueFrom(this.client.diagnoses(this.visitId, command));
      this.notify.success('تم إضافة التشخيص بنجاح');
      this.cancelAdd();
    } catch (err) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isLoading.set(false);
    }
  }

  async deleteDiagnosis(id: string) {
    this.notify.info('ميزة الحذف غير متاحة حالياً');
    this.deletingId.set(null);
  }
}
