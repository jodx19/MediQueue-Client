import { Component, inject, signal, computed, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { firstValueFrom, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import {
  PatientsClient,
  ClinicalVisitsClient,
  CreateInvoiceCommand,
  CreateInvoiceItemDto,
} from '../../../../core/api/mediqueue-api';
import { ApiErrorHandlerService } from '../../../../core/services/api-error-handler.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { InvoiceService } from '../../services/invoice.service';

interface InvoiceLineItemForm {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  source: 'manual' | 'procedure' | 'lab' | 'imaging';
}

let itemIdCounter = 0;
function nextId(): string {
  return `item_${++itemIdCounter}_${Date.now()}`;
}

function makeItem(overrides?: Partial<InvoiceLineItemForm>): InvoiceLineItemForm {
  return {
    id: nextId(),
    description: '',
    quantity: 1,
    unitPrice: 0,
    lineTotal: 0,
    source: 'manual',
    ...overrides,
  };
}

@Component({
  selector: 'app-create-invoice',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="p-6 bg-mq-navy min-h-screen font-cairo" dir="rtl">
      <div class="max-w-6xl mx-auto space-y-6">

        <div class="page-header">
          <div>
            <button (click)="router.navigate(['/invoices'])"
                    class="flex items-center gap-2 text-mq-s400 hover:text-white text-sm transition-colors mb-3">
              <lucide-icon name="arrow-right" [size]="14"/>
              العودة للفواتير
            </button>
            <h1 class="page-title" data-testid="page-title">إنشاء فاتورة</h1>
            <p class="page-sub">إصدار فاتورة جديدة للمريض</p>
          </div>
        </div>

        @if (importBanner()) {
          <div class="flex items-center justify-between px-4 py-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30">
            <span class="text-indigo-300 text-sm font-medium">{{ importBanner() }}</span>
            <button (click)="importBanner.set('')" class="text-indigo-400 hover:text-indigo-200 p-1">
              <lucide-icon name="x" [size]="16"/>
            </button>
          </div>
        }

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <!-- ── العمود الأيمن: المريض + البنود ── -->
          <div class="lg:col-span-2 space-y-6">

            <!-- اختيار المريض -->
            <div class="mq-card-dark p-6">
              <label class="mq-label block mb-3">المريض</label>
              @if (selectedPatient()) {
                <div class="flex items-center gap-3 px-4 py-3 rounded-xl bg-mq-teal/10 border border-mq-teal/30">
                  <div class="w-10 h-10 rounded-full bg-mq-teal/20 flex items-center justify-center text-mq-t400 font-bold">
                    {{ selectedPatient()!.fullName?.[0] || '؟' }}
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-white font-semibold text-sm truncate">{{ selectedPatient()!.fullName }}</p>
                    <p class="text-xs text-mq-s400">{{ selectedPatient()!.medicalRecordNumber }}</p>
                  </div>
                  <button (click)="clearPatient()" class="text-mq-s400 hover:text-rose-400 p-1">
                    <lucide-icon name="x" [size]="18"/>
                  </button>
                </div>
              } @else {
                <div class="relative">
                  <input type="text" [ngModel]="patientSearchQuery()"
                         (ngModelChange)="patientSearchQueryChanged($event)"
                         placeholder="ابحث باسم المريض أو رقم السجل..."
                         class="mq-input w-full"/>
                  @if (patientSearchResults().length > 0) {
                    <div class="absolute z-20 top-full mt-1 left-0 right-0 bg-mq-800 border border-mq-700 rounded-xl shadow-xl overflow-hidden">
                      @for (p of patientSearchResults(); track p.id) {
                        <button (click)="selectPatient(p)"
                                class="w-full text-right px-4 py-3 hover:bg-mq-teal/10 text-sm text-white border-b border-mq-700/50 last:border-0 transition-colors">
                          <span class="font-medium">{{ p.fullName }}</span>
                          <span class="text-mq-s400 mr-2 text-xs">{{ p.medicalRecordNumber }}</span>
                        </button>
                      }
                    </div>
                  }
                </div>
              }
            </div>

            <!-- بنود الفاتورة -->
            <div class="mq-card-dark p-6">
              <div class="flex items-center justify-between gap-4 mb-4">
                <h3 class="text-white font-bold">بنود الفاتورة</h3>
                <button (click)="addItem()" class="btn-ghost text-sm flex items-center gap-2 px-3 py-1.5">
                  <lucide-icon name="plus" [size]="14"/>
                  إضافة بند
                </button>
              </div>

              @if (lineItems().length === 0) {
                <div class="py-10 text-center">
                  <lucide-icon name="receipt" [size]="30" class="mx-auto text-mq-s500 mb-3"/>
                  <p class="text-mq-s500 text-sm mb-5">لا توجد بنود بعد — أضف البند الأول لبدء الفوترة.</p>
                  <button (click)="addItem()" class="btn-primary text-sm px-5 py-2.5 inline-flex items-center gap-2 mx-auto">
                    <lucide-icon name="plus" [size]="14"/>
                    إضافة بند
                  </button>
                </div>
              } @else {
                <div class="mq-table-wrapper">
                  <table class="mq-table">
                    <thead>
                      <tr>
                        <th class="mq-th">الوصف</th>
                        <th class="mq-th w-20 text-center">الكمية</th>
                        <th class="mq-th w-32 text-left">سعر الوحدة</th>
                        <th class="mq-th w-32 text-left">الإجمالي</th>
                        <th class="mq-th w-12"></th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (item of lineItems(); track item.id; let idx = $index) {
                        <tr>
                          <td class="mq-td">
                            <input type="text" [ngModel]="item.description"
                                   (ngModelChange)="updateItem(idx, 'description', $event)"
                                   class="mq-input !px-3 !py-2 text-sm" placeholder="وصف البند"/>
                          </td>
                          <td class="mq-td">
                            <input type="number" [ngModel]="item.quantity"
                                   (ngModelChange)="updateItem(idx, 'quantity', +$event || 1)"
                                   class="mq-input !px-2 !py-2 text-center text-sm" min="1"/>
                          </td>
                          <td class="mq-td">
                            <div class="flex items-center justify-start gap-1.5">
                              <span class="text-xs text-mq-s400">ج.م</span>
                              <input type="number" [ngModel]="item.unitPrice"
                                     (ngModelChange)="updateItem(idx, 'unitPrice', +$event || 0)"
                                     class="mq-input !px-2 !py-2 text-left text-sm w-24" min="0" step="0.01"/>
                            </div>
                          </td>
                          <td class="mq-td text-left font-mono text-white font-semibold text-sm">
                            {{ item.lineTotal.toLocaleString() }} ج.م
                          </td>
                          <td class="mq-td text-center">
                            <button (click)="removeItem(idx)" class="text-mq-s400 hover:text-rose-400 p-1">
                              <lucide-icon name="trash-2" [size]="14"/>
                            </button>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              }
            </div>
          </div>

          <!-- ── العمود الأيسر: الملخص + الإجراءات ── -->
          <div class="space-y-6">

            <!-- الإجماليات -->
            <div class="mq-card-dark p-6">
              <h3 class="text-white font-bold mb-4">الملخص</h3>
              <div class="space-y-2.5 text-sm">
                <div class="flex justify-between">
                  <span class="text-mq-s400">المجموع الفرعي</span>
                  <span class="text-white font-mono">{{ subtotal().toLocaleString() }} ج.م</span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-mq-s400">الخصم</span>
                  <div class="flex items-center gap-2">
                    <div class="flex rounded-lg overflow-hidden border border-mq-700 text-xs">
                      <button (click)="discountType.set('percentage')"
                              [class]="discountType() === 'percentage' ? 'px-2.5 py-1.5 bg-mq-teal text-white font-semibold' : 'px-2.5 py-1.5 bg-mq-800 text-mq-s400'">
                        %
                      </button>
                      <button (click)="discountType.set('fixed')"
                              [class]="discountType() === 'fixed' ? 'px-2.5 py-1.5 bg-mq-teal text-white font-semibold' : 'px-2.5 py-1.5 bg-mq-800 text-mq-s400'">
                        ج.م
                      </button>
                    </div>
                    <input type="number" [ngModel]="discountValue()"
                           (ngModelChange)="discountValue.set(+$event || 0)"
                           class="mq-input !px-2 !py-1.5 text-left text-sm w-20" min="0"/>
                  </div>
                </div>
                @if (discountValue() > 0) {
                  <div class="flex justify-between text-xs text-emerald-400">
                    <span></span>
                    <span>-{{ discountAmount().toLocaleString() }} ج.م</span>
                  </div>
                }
                <div class="flex justify-between items-baseline pt-3 mt-1 border-t border-mq-700">
                  <span class="text-white font-bold">الإجمالي</span>
                  <span class="text-sky-400 font-mono text-xl font-bold">{{ total().toLocaleString() }} ج.م</span>
                </div>
              </div>
            </div>

            <!-- تاريخ الاستحقاق + الملاحظات -->
            <div class="mq-card-dark p-6 space-y-4">
              <div class="space-y-1.5">
                <label class="mq-label">تاريخ الاستحقاق</label>
                <input type="date" [ngModel]="dueDate()" (ngModelChange)="dueDate.set($event)"
                       class="mq-input w-full"/>
              </div>
              <div class="space-y-1.5">
                <label class="mq-label">ملاحظات داخلية</label>
                <textarea [ngModel]="notes()" (ngModelChange)="notes.set($event)"
                          class="mq-input w-full" rows="3" placeholder="ملاحظات اختيارية..."></textarea>
              </div>
            </div>

            <!-- الإجراءات -->
            <div class="mq-card-dark p-4 space-y-2.5">
              <button (click)="saveAndSend()" [disabled]="isSaving() || !canSave()"
                      class="btn-primary w-full py-2.5 text-sm flex items-center justify-center gap-2">
                @if (isSaving()) {
                  <lucide-icon name="loader-circle" class="animate-spin" [size]="14"/>
                }
                <lucide-icon name="send" [size]="14"/>
                حفظ وإرسال
              </button>
              <button (click)="saveDraft()" [disabled]="isSaving() || !canSave()"
                      class="btn-ghost w-full py-2.5 text-sm flex items-center justify-center gap-2 border border-mq-700">
                @if (isSaving()) {
                  <lucide-icon name="loader-circle" class="animate-spin" [size]="14"/>
                }
                حفظ كمسودة
              </button>
              <button (click)="router.navigate(['/invoices'])"
                      class="btn-ghost w-full py-2.5 text-sm">إلغاء</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class CreateInvoiceComponent implements OnInit {
  private readonly patientsClient = inject(PatientsClient);
  private readonly visitsClient = inject(ClinicalVisitsClient);
  private readonly invoiceService = inject(InvoiceService);
  private readonly notify = inject(NotificationService);
  private readonly apiErrorHandler = inject(ApiErrorHandlerService);
  private readonly route = inject(ActivatedRoute);
  readonly router = inject(Router);

  selectedPatient = signal<any | null>(null);
  lineItems = signal<InvoiceLineItemForm[]>([]);
  discountType = signal<'percentage' | 'fixed'>('percentage');
  discountValue = signal<number>(0);
  notes = signal<string>('');
  dueDate = signal<string>('');
  importBanner = signal<string>('');

  isLoading = signal(false);
  isSaving = signal(false);
  patientSearchQuery = signal('');
  patientSearchResults = signal<any[]>([]);

  private search$ = new Subject<string>();

  subtotal = computed(() =>
    this.lineItems().reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  );

  discountAmount = computed(() => {
    if (this.discountType() === 'percentage')
      return this.subtotal() * (this.discountValue() / 100);
    return this.discountValue();
  });

  total = computed(() => {
    const d = Math.min(this.discountAmount(), this.subtotal());
    return this.subtotal() - d;
  });

  canSave = computed(() =>
    !!this.selectedPatient() && this.lineItems().length > 0 &&
    this.lineItems().some(i => i.description.trim().length > 0)
  );

  constructor() {
    this.search$.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe((term: string) => this.searchPatients(term));
  }

  async ngOnInit() {
    const patientId = this.route.snapshot.queryParamMap.get('patientId');
    const visitId = this.route.snapshot.queryParamMap.get('visitId');

    if (patientId) {
      try {
        const result = await firstValueFrom(this.patientsClient.patientsGET2(patientId));
        this.selectedPatient.set(result as any);
      } catch {
        this.notify.warning('تعذر تحميل بيانات المريض المحددة مسبقاً.');
      }
    }

    if (visitId) {
      try {
        const visit = await firstValueFrom(this.visitsClient.clinicalVisitsGET(visitId));
        const procedures = (visit as any)?.procedures ?? [];
        if (procedures.length > 0) {
          const items = procedures.map((p: any) => makeItem({
            description: p.description || p.cptCode || 'إجراء طبي',
            quantity: 1,
            unitPrice: p.fee || 0,
            lineTotal: p.fee || 0,
            source: 'procedure',
          }));
          this.lineItems.update(existing => [...existing, ...items]);
          this.importBanner.set(`تم استيراد ${items.length} إجراء/إجراءات من الزيارة #${visitId.substring(0, 8)}`);
        }
      } catch {
        this.notify.warning('تعذر تحميل إجراءات الزيارة.');
      }
    }
  }

  patientSearchQueryChanged(value: string) {
    this.patientSearchQuery.set(value);
    this.search$.next(value);
  }

  private async searchPatients(term: string) {
    if (!term.trim()) {
      this.patientSearchResults.set([]);
      return;
    }
    try {
      const result: any = await firstValueFrom(this.patientsClient.search(term, 1, 10));
      this.patientSearchResults.set(result?.items ?? []);
    } catch {
      this.patientSearchResults.set([]);
    }
  }

  selectPatient(p: any) {
    this.selectedPatient.set(p);
    this.patientSearchQuery.set('');
    this.patientSearchResults.set([]);
  }

  clearPatient() {
    this.selectedPatient.set(null);
  }

  addItem() {
    this.lineItems.update(items => [...items, makeItem()]);
  }

  removeItem(index: number) {
    this.lineItems.update(items => items.filter((_, i) => i !== index));
  }

  updateItem(index: number, field: string, value: any) {
    this.lineItems.update(items => {
      const updated = items.map((item, i) => {
        if (i !== index) return item;
        const changed = { ...item, [field]: value };
        changed.lineTotal = changed.quantity * changed.unitPrice;
        return changed;
      });
      return updated;
    });
  }

  private async createInvoice(status: number): Promise<string | null> {
    this.isSaving.set(true);
    try {
      const command = new CreateInvoiceCommand({
        patientId: this.selectedPatient()!.id,
        items: this.lineItems()
          .filter(i => i.description.trim().length > 0)
          .map(i => new CreateInvoiceItemDto({
            description: i.description,
            quantity: i.quantity,
            unitPrice: i.unitPrice,
          })),
      });
      const id = await this.invoiceService.createInvoice(command);

      if (this.discountValue() > 0) {
        try {
          const { ApplyDiscountCommand } = await import('../../../../core/api/mediqueue-api');
          await this.invoiceService.applyDiscount(id, new ApplyDiscountCommand({
            invoiceId: id,
            discountAmount: this.discountAmount(),
            reason: 'تم التطبيق أثناء إنشاء الفاتورة',
          }));
        } catch { /* discount is best-effort */ }
      }

      return id;
    } catch (err) {
      this.apiErrorHandler.handle(err);
      return null;
    } finally {
      this.isSaving.set(false);
    }
  }

  async saveDraft() {
    const id = await this.createInvoice(1);
    if (id) {
      this.notify.success('تم حفظ الفاتورة كمسودة.');
      this.router.navigate(['/invoices', id]);
    }
  }

  async saveAndSend() {
    const id = await this.createInvoice(2);
    if (id) {
      this.notify.success('تم إرسال الفاتورة للمريض.');
      this.router.navigate(['/invoices', id]);
    }
  }
}
