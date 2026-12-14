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
    <div class="space-y-6 font-cairo" dir="rtl">
      <div class="flex items-center justify-between">
        <h3 class="text-white font-black text-base flex items-center gap-2">
          <lucide-icon name="pill" class="text-emerald-400" [size]="18"/>
          الروشتة والأدوية الموصوفة
        </h3>
        @if (!readonly) {
          <button (click)="isAdding.set(!isAdding())"
                  class="btn-primary text-sm flex items-center gap-2 px-4 py-2">
            <lucide-icon name="plus" [size]="14"/>
            إضافة دواء للروشتة
          </button>
        }
      </div>

      <!-- Drug Interaction Result Modal -->
      @if (interactionResult()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" dir="rtl">
          <div class="bg-[#09152C] p-6 rounded-2xl w-full max-w-lg space-y-4 shadow-2xl border border-amber-500/30">
            <div class="flex items-center gap-3">
              <lucide-icon name="triangle-alert" class="text-amber-400 flex-shrink-0" [size]="20"/>
              <h4 class="text-white font-black text-base">⚠️ تحذير تفاعل دوائي محتمل</h4>
            </div>
            <p class="text-slate-300 text-sm">{{ interactionResult()!.summary }}</p>
            <div class="space-y-3 max-h-64 overflow-y-auto">
              @for (interaction of interactionResult()!.interactions; track $index) {
                <div class="p-3 rounded-xl border" [ngClass]="severityClass(interaction.severity)">
                  <div class="flex items-center justify-between mb-1">
                    <span class="text-white font-bold text-sm" dir="ltr">
                      {{ interaction.drug1 }} + {{ interaction.drug2 }}
                    </span>
                    <span class="text-xs font-bold px-2 py-0.5 rounded-full" [ngClass]="severityBadge(interaction.severity)">
                      {{ interaction.severity }}
                    </span>
                  </div>
                  <p class="text-slate-300 text-xs">{{ interaction.description }}</p>
                  @if (interaction.recommendation) {
                    <p class="text-amber-300 text-xs mt-1 font-medium">⚕ {{ interaction.recommendation }}</p>
                  }
                </div>
              }
            </div>
            <div class="flex gap-3 pt-2 border-t border-white/10">
              <button (click)="proceedAnyway()"
                      class="btn-ghost px-4 py-2.5 text-xs text-amber-400 hover:text-white border border-amber-500/40 hover:border-amber-400 rounded-xl transition-colors">
                ⚠ المتابعة على مسؤوليتي
              </button>
              <button (click)="cancelInteraction()"
                      class="btn-primary px-4 py-2.5 text-sm flex-1">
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
          <div class="bg-[#09152C] border border-white/10 rounded-2xl p-6 border-r-4 border-r-emerald-500 space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="mq-label">اسم الدواء <span class="text-rose-400">*</span></label>
                <input type="text" [(ngModel)]="form.medicationName" class="mq-input" placeholder="مثال: Amoxicillin"/>
              </div>
              <div class="space-y-1.5">
                <label class="mq-label">الجرعة / التركيز <span class="text-rose-400">*</span></label>
                <input type="text" [(ngModel)]="form.dosage" class="mq-input" placeholder="مثال: 500mg"/>
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div class="space-y-1.5">
                <label class="mq-label">معدل التكرار</label>
                <select [(ngModel)]="form.frequency" class="mq-input mq-select bg-[#060D1A]">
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
                <input type="number" [(ngModel)]="form.quantity" class="mq-input" placeholder="1"/>
              </div>
            </div>
            <div class="space-y-1.5">
              <label class="mq-label">تعليمات الاستخدام</label>
              <textarea [(ngModel)]="form.instructions" class="mq-input" rows="2" placeholder="مثال: قرص بعد الأكل..."></textarea>
            </div>
            <div class="flex items-center gap-3 pt-2">
              <button (click)="confirmAdd()" [disabled]="!form.medicationName.trim() || !form.dosage.trim()"
                      class="btn-primary px-5 py-2.5 text-sm">حفظ وإضافة للروشتة</button>
              <button (click)="cancelAdd()" class="btn-ghost px-5 py-2.5 text-sm">إلغاء</button>
            </div>
          </div>
        }

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          @for (rx of prescriptions(); track rx.id) {
            <div class="bg-[#09152C] p-5 border border-white/10 rounded-2xl card">
              <div class="flex items-start justify-between mb-3">
                <div>
                  @if (rx.prescriptionNumber) {
                    <span class="text-[10px] text-slate-400 font-mono" dir="ltr">{{ rx.prescriptionNumber }}</span>
                  }
                  <h4 class="text-white font-black text-sm mt-1">روشتة طبية</h4>
                </div>
                <button (click)="printPrescription(rx)"
                        class="text-slate-400 hover:text-teal-400 transition-colors p-1.5 rounded-lg hover:bg-white/5 flex items-center gap-1 text-xs"
                        title="طباعة الروشتة">
                  <lucide-icon name="printer" [size]="15"/>
                  <span>طباعة</span>
                </button>
              </div>
              <div class="space-y-2">
                @for (item of rx.items; track $index) {
                  <div class="p-3 rounded-xl bg-[#060D1A] border border-white/8">
                    <div class="flex items-center justify-between">
                      <span class="text-white font-bold text-sm">{{ item.medicationName }}</span>
                      <span class="text-teal-400 text-xs font-black" dir="ltr">{{ item.dosage }}</span>
                    </div>
                    <div class="flex items-center gap-3 mt-1.5 text-[11px] text-slate-400">
                      <span>{{ frequencyLabel(item.frequency) }}</span>
                      @if (item.duration) {
                        <span class="flex items-center gap-1">
                          <span class="w-1 h-1 rounded-full bg-slate-600"></span>
                          <span>{{ item.duration }}</span>
                        </span>
                      }
                    </div>
                    @if (item.instructions) {
                      <p class="text-slate-400 text-[11px] mt-1.5">{{ item.instructions }}</p>
                    }
                  </div>
                }
              </div>
              <div class="flex items-center justify-between mt-3 pt-3 border-t border-white/8 text-[10px] text-slate-400">
                <span>تاريخ الإصدار: {{ rx.issuedAt | date:'MMM d, y' }}</span>
                @if (rx.validUntil) {
                  <span>صالحة حتى: {{ rx.validUntil | date:'MMM d, y' }}</span>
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
      case 'contraindicated': return 'bg-rose-500/10 border-rose-500/40';
      case 'major': return 'bg-red-500/10 border-red-500/40';
      case 'moderate': return 'bg-amber-500/10 border-amber-500/40';
      default: return 'bg-yellow-500/10 border-yellow-500/30';
    }
  }

  severityBadge(severity: string): string {
    switch (severity?.toLowerCase()) {
      case 'contraindicated': return 'bg-rose-600/30 text-rose-300';
      case 'major': return 'bg-red-600/30 text-red-300';
      case 'moderate': return 'bg-amber-600/30 text-amber-300';
      default: return 'bg-yellow-600/30 text-yellow-300';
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
