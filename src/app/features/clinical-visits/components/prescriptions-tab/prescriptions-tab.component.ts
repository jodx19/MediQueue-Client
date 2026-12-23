import { Component, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { firstValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import {
  ClinicalVisitsClient,
  CreatePrescriptionCommand,
  PrescriptionItemDto,
} from '../../../../core/api/mediqueue-api';
import { environment } from '../../../../../environments/environment';
import { ApiErrorHandlerService } from '../../../../core/services/api-error-handler.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { LoadingSkeletonComponent } from '../../../../shared/components/loading-skeleton/loading-skeleton.component';

@Component({
  selector: 'app-prescriptions-tab',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, EmptyStateComponent, LoadingSkeletonComponent],
  template: `
    <div class="space-y-5" dir="rtl">
      <div class="flex items-center justify-between">
        <h3 class="text-ds-ink font-semibold text-base flex items-center gap-2">
          <lucide-icon name="pill" class="text-ds-primary" [size]="18"/>
          الروشتة والأدوية الموصوفة
        </h3>
        @if (!readonly) {
          <button (click)="isAdding.set(!isAdding())"
                  class="btn-primary text-xs px-4 py-2">
            <lucide-icon name="plus" [size]="14"/>
            إضافة دواء للروشتة
          </button>
        }
      </div>

      <!-- Drug Interaction Result Modal -->
      @if (interactionResult()) {
        <div class="modal-overlay" dir="rtl">
          <div class="modal-panel max-w-lg p-6 space-y-4 border-ds-st-wait-ink/40">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-ds-st-wait-bg text-ds-st-wait-ink flex items-center justify-center flex-shrink-0">
                <lucide-icon name="triangle-alert" [size]="20"/>
              </div>
              <h4 class="text-ds-ink font-semibold text-base">تحذير تفاعل دوائي محتمل</h4>
            </div>
            <p class="text-ds-ink-2 text-sm leading-relaxed">{{ interactionResult()!.summary }}</p>
            <div class="space-y-3 max-h-64 overflow-y-auto">
              @for (interaction of interactionResult()!.interactions; track $index) {
                <div class="p-3.5 rounded-xl border" [ngClass]="severityClass(interaction.severity)">
                  <div class="flex items-center justify-between mb-1">
                    <span class="text-ds-ink font-semibold text-sm" dir="ltr">
                      <bdi>{{ interaction.drug1 }} + {{ interaction.drug2 }}</bdi>
                    </span>
                    <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full" [ngClass]="severityBadge(interaction.severity)">
                      {{ interaction.severity }}
                    </span>
                  </div>
                  <p class="text-ds-ink-2 text-xs leading-relaxed">{{ interaction.description }}</p>
                  @if (interaction.recommendation) {
                    <p class="text-ds-ink font-medium text-xs mt-1.5">{{ interaction.recommendation }}</p>
                  }
                </div>
              }
            </div>
            <div class="flex gap-3 pt-3 border-t border-ds-line">
              <button (click)="proceedAnyway()"
                      class="btn-ghost px-4 py-2 text-xs !text-ds-st-wait-ink !border-ds-st-wait-ink/40 hover:!bg-ds-st-wait-bg">
                المتابعة على مسؤوليتي
              </button>
              <button (click)="cancelInteraction()"
                      class="btn-primary px-4 py-2 text-xs flex-1">
                إلغاء — اختيار دواء بديل
              </button>
            </div>
          </div>
        </div>
      }

      @if (isLoading()) {
        <app-loading-skeleton type="table" [count]="3"/>
      } @else if (prescriptions().length === 0 && !isAdding()) {
        <app-empty-state icon="pill" title="لا توجد روشتات مسجلة"
                         description="لم يتم وصف أي أدوية لهذه الزيارة حتى الآن."/>
      } @else {
        @if (isAdding()) {
          <div class="mq-card p-6 border-r-4 border-r-ds-primary space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="mq-label">اسم الدواء <span class="text-ds-st-late-ink">*</span></label>
                <input type="text" [(ngModel)]="form.medicationName" class="mq-input" placeholder="مثال: Amoxicillin"/>
              </div>
              <div class="space-y-1.5">
                <label class="mq-label">الجرعة / التركيز <span class="text-ds-st-late-ink">*</span></label>
                <input type="text" [(ngModel)]="form.dosage" dir="ltr" class="mq-input text-left" placeholder="500mg"/>
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div class="space-y-1.5">
                <label class="mq-label">معدل التكرار</label>
                <select [(ngModel)]="form.frequency" class="mq-select">
                  <option value="Once daily">مرة واحدة يومياً</option>
                  <option value="Twice daily">مرتان يومياً (كل 12 ساعة)</option>
                  <option value="Three times daily">ثلاث مرات يومياً (كل 8 ساعات)</option>
                  <option value="Four times daily">أربع مرات يومياً (كل 6 ساعات)</option>
                  <option value="As needed">عند اللزوم</option>
                </select>
              </div>
              <div class="space-y-1.5">
                <label class="mq-label">المدة</label>
                <input type="text" [(ngModel)]="form.duration" class="mq-input" placeholder="مثال: 7 أيام"/>
              </div>
              <div class="space-y-1.5">
                <label class="mq-label">الكمية / العبوات</label>
                <input type="number" [(ngModel)]="form.quantity" dir="ltr" class="mq-input text-left tabular-nums" placeholder="1"/>
              </div>
            </div>
            <div class="space-y-1.5">
              <label class="mq-label">تعليمات الاستخدام</label>
              <textarea [(ngModel)]="form.instructions" class="mq-textarea" rows="2" placeholder="مثال: قرص بعد الأكل..."></textarea>
            </div>
            <div class="flex items-center gap-3 pt-2">
              <button (click)="confirmAdd()" [disabled]="!form.medicationName.trim() || !form.dosage.trim()"
                      class="btn-primary px-5 py-2 text-xs">حفظ وإضافة للروشتة</button>
              <button (click)="cancelAdd()" class="btn-ghost px-5 py-2 text-xs">إلغاء</button>
            </div>
          </div>
        }

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          @for (rx of prescriptions(); track rx.id) {
            <div class="mq-card p-5">
              <div class="flex items-start justify-between mb-3">
                <div>
                  @if (rx.prescriptionNumber) {
                    <span class="text-xs text-ds-ink-3 font-mono tabular-nums" dir="ltr"><bdi>{{ rx.prescriptionNumber }}</bdi></span>
                  }
                  <h4 class="text-ds-ink font-semibold text-sm mt-0.5">روشتة طبية</h4>
                </div>
                <button (click)="printPrescription(rx)"
                        class="btn-ghost !py-1 !px-2.5 !text-xs text-ds-primary"
                        title="طباعة الروشتة">
                  <lucide-icon name="printer" [size]="14"/>
                  <span>طباعة</span>
                </button>
              </div>
              <div class="space-y-2">
                @for (item of rx.items; track $index) {
                  <div class="p-3 rounded-xl bg-ds-canvas border border-ds-line">
                    <div class="flex items-center justify-between">
                      <span class="text-ds-ink font-semibold text-sm">{{ item.medicationName }}</span>
                      <span class="text-ds-primary text-xs font-semibold tabular-nums" dir="ltr"><bdi>{{ item.dosage }}</bdi></span>
                    </div>
                    <div class="flex items-center gap-3 mt-1.5 text-xs text-ds-ink-3">
                      <span>{{ frequencyLabel(item.frequency) }}</span>
                      @if (item.duration) {
                        <span class="flex items-center gap-1">
                          <span class="w-1 h-1 rounded-full bg-ds-line-strong"></span>
                          <span>{{ item.duration }}</span>
                        </span>
                      }
                    </div>
                    @if (item.instructions) {
                      <p class="text-ds-ink-2 text-xs mt-1.5">{{ item.instructions }}</p>
                    }
                  </div>
                }
              </div>
              <div class="flex items-center justify-between mt-3 pt-3 border-t border-ds-line text-xs text-ds-ink-3 tabular-nums">
                <span>تاريخ الإصدار: <bdi dir="ltr">{{ rx.issuedAt | date:'MMM d, y' }}</bdi></span>
                @if (rx.validUntil) {
                  <span>صالحة حتى: <bdi dir="ltr">{{ rx.validUntil | date:'MMM d, y' }}</bdi></span>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class PrescriptionsTabComponent {
  @Input({ required: true }) visitId!: string;
  @Input() readonly = false;
  @Input() set visitData(v: any) { if (v) this.loadFromVisit(v); }

  private readonly client = inject(ClinicalVisitsClient);
  private readonly http = inject(HttpClient);
  private readonly apiErrorHandler = inject(ApiErrorHandlerService);
  private readonly notify = inject(NotificationService);

  prescriptions = signal<any[]>([]);
  isLoading = signal(false);
  isAdding = signal(false);

  /** Holds GPT-4 drug interaction result when interactions are found. Null = no modal. */
  interactionResult = signal<any | null>(null);
  /** Tracks the pending form data while user decides on interaction warning. */
  private pendingSubmit: (() => Promise<void>) | null = null;

  form = { medicationName: '', dosage: '', frequency: 'Twice daily', duration: '', quantity: 0, instructions: '' };
  lastCheckedDrug = '';

  loadFromVisit(visit: any) {
    this.prescriptions.set(visit?.prescriptions ?? []);
  }

  cancelAdd() {
    this.isAdding.set(false);
    this.interactionResult.set(null);
    this.lastCheckedDrug = '';
    this.form = { medicationName: '', dosage: '', frequency: 'Twice daily', duration: '', quantity: 0, instructions: '' };
  }

  async confirmAdd() {
    if (!this.form.medicationName.trim() || !this.form.dosage.trim()) return;

    const newDrug = this.form.medicationName.trim();
    this.isLoading.set(true);

    try {
      // Step 8 (AI features): call drug-interaction check API — RESOLVED
      // Check GPT-4 drug interactions when adding a new drug
      if (this.lastCheckedDrug !== newDrug) {
        const currentDrugs = this.prescriptions()
          .flatMap((rx: any) => rx.items || [])
          .map((item: any) => item.medicationName as string)
          .filter(Boolean);

        if (currentDrugs.length > 0) {
          const result = await firstValueFrom(
            this.http.post<any>(`${environment.apiBaseUrl}/api/drug-interactions/check`, {
              currentDrugNames: currentDrugs,
              newDrugName: newDrug,
            })
          );

          if (result?.hasInteractions && result.interactions?.length > 0) {
            // Store result and a callback to proceed after user decision
            this.interactionResult.set(result);
            this.lastCheckedDrug = newDrug;
            this.pendingSubmit = () => this.savePrescription();
            this.isLoading.set(false);
            return; // Pause — wait for user decision in modal
          }
        }
      }

      // No interactions found or user acknowledged — save directly
      await this.savePrescription();
    } catch (err) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isLoading.set(false);
    }
  }

  /** User clicked 'Proceed Anyway' in the interaction warning modal. */
  async proceedAnyway() {
    this.interactionResult.set(null);
    if (this.pendingSubmit) {
      this.isLoading.set(true);
      try {
        await this.pendingSubmit();
      } catch (err) {
        this.apiErrorHandler.handle(err);
      } finally {
        this.isLoading.set(false);
        this.pendingSubmit = null;
      }
    }
  }

  /** User clicked 'Cancel' in the interaction warning modal. */
  cancelInteraction() {
    this.interactionResult.set(null);
    this.lastCheckedDrug = '';
    this.pendingSubmit = null;
  }

  /** Saves the prescription to the backend. Called after interaction check passes or is acknowledged. */
  private async savePrescription() {
    const item = new PrescriptionItemDto({
      medicationName: this.form.medicationName,
      dosage: this.form.dosage,
      frequency: this.form.frequency,
      duration: this.form.duration || undefined,
      quantity: this.form.quantity || undefined,
      instructions: this.form.instructions || undefined,
    });
    const command = new CreatePrescriptionCommand({
      visitId: this.visitId,
      items: [item],
    });
    await firstValueFrom(this.client.prescriptions(this.visitId, command));
    this.notify.success('تمت إضافة الدواء للروشتة بنجاح');
    this.interactionResult.set(null);
    this.lastCheckedDrug = '';
    this.pendingSubmit = null;
    this.cancelAdd();
  }

  frequencyLabel(freq: string): string {
    const map: Record<string, string> = {
      'Once daily': 'مرة واحدة يومياً',
      'Twice daily': 'مرتان يومياً',
      'Three times daily': 'ثلاث مرات يومياً',
      'Four times daily': 'أربع مرات يومياً',
      'As needed': 'عند اللزوم',
    };
    return map[freq] ?? freq;
  }

  severityClass(severity: string): string {
    switch (severity?.toLowerCase()) {
      case 'contraindicated': return 'bg-ds-st-late-bg border-ds-st-late-ink/35';
      case 'major': return 'bg-ds-st-late-bg border-ds-st-late-ink/30';
      case 'moderate': return 'bg-ds-st-wait-bg border-ds-st-wait-ink/30';
      default: return 'bg-ds-st-wait-bg/70 border-ds-st-wait-ink/25';
    }
  }

  severityBadge(severity: string): string {
    switch (severity?.toLowerCase()) {
      case 'contraindicated': return 'bg-ds-st-late-ink text-white';
      case 'major': return 'bg-ds-st-late-ink text-white';
      case 'moderate': return 'bg-ds-st-wait-ink text-white';
      default: return 'bg-ds-st-wait-ink text-white';
    }
  }

  printPrescription(rx: any) {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <html dir="rtl" lang="ar"><head><title>روشتة طبية إلكترونية — MediQueue</title>
      <style>
        body { font-family: 'Cairo', 'Segoe UI', Tahoma, sans-serif; padding: 36px; max-width: 720px; margin: auto; color: #0f172a; line-height: 1.7; }
        .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #0D9488; padding-bottom: 16px; margin-bottom: 24px; }
        .brand { font-size: 22px; font-weight: 900; color: #0D9488; }
        .item { padding: 12px 16px; margin-bottom: 12px; border: 1px solid #e2e8f0; border-right: 4px solid #0D9488; border-radius: 8px; }
        @media print { body { margin: 0; padding: 20px; } }
      </style></head><body>
      <div class="header">
        <div>
          <div class="brand">MediQueue EMR — روشتة طبية معتمدة</div>
          <div>رقم الروشتة: <strong>${rx.prescriptionNumber || ''}</strong></div>
        </div>
        <div>التاريخ: <strong>${new Date(rx.issuedAt).toLocaleDateString('ar-EG')}</strong></div>
      </div>
      ${(rx.items ?? []).map((item: any) => `
        <div class="item">
          <div style="display:flex;justify-content:space-between;font-size:16px;">
            <strong>Rx: ${item.medicationName}</strong>
            <span style="color:#0D9488;font-weight:bold;">${item.dosage}</span>
          </div>
          <div style="font-size:13px;color:#475569;margin-top:4px;">
            ${this.frequencyLabel(item.frequency)} ${item.duration ? '· لمدة ' + item.duration : ''}
          </div>
          ${item.instructions ? `<div style="font-size:12px;color:#0f172a;margin-top:4px;"><em>التعليمات: ${item.instructions}</em></div>` : ''}
        </div>
      `).join('')}
      <hr style="margin-top:32px;border-color:#e2e8f0;"/>
      <p style="color:#64748b;font-size:12px;text-align:center;">روشتة إلكترونية موثقة رقمياً عبر منظومة MediQueue EMR</p>
      <script>window.print();window.close();</script>
      </body></html>
    `);
    printWindow.document.close();
  }
}
