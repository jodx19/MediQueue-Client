import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import {
  RecordPaymentCommand, ApplyDiscountCommand,
  InvoicesClient, PaymentMethod, InvoiceStatus
} from '../../../core/api/mediqueue-api';
import { firstValueFrom } from 'rxjs';
import { NotificationService } from '../../../core/services/notification.service';
import { ApiErrorHandlerService } from '../../../core/services/api-error-handler.service';
import { InvoiceStatusPipe } from '../../../shared/pipes/invoice-status.pipe';
import { getInvoiceStatusLabel, invoiceStatusFromNumber } from '../../../core/utils/invoice-status.utils';
import { InvoiceService } from '../services/invoice.service';

const IS = InvoiceStatus;

@Component({
  selector: 'app-invoice-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, InvoiceStatusPipe],
  templateUrl: './invoice-detail.component.html',
})
export class InvoiceDetailComponent implements OnInit {
  private readonly invoicesClient = inject(InvoicesClient);
  private readonly notify = inject(NotificationService);
  private readonly apiErrorHandler = inject(ApiErrorHandlerService);
  private readonly invoiceService = inject(InvoiceService);
  private readonly route = inject(ActivatedRoute);
  public readonly router = inject(Router);

  readonly IS = IS;

  invoiceId = '';
  invoice = signal<any>(null);
  isLoading = signal(true);
  isProcessingPayment = signal(false);
  isApplyingDiscount = signal(false);

  showPaymentForm = signal(false);
  paymentAmount = signal<number>(0);
  paymentMethod = signal<PaymentMethod>(PaymentMethod._1);
  paymentDate = signal<string>('');
  paymentNote = signal<string>('');

  discountAmount = signal<number>(0);
  isDraft = computed(() => this.invoice()?.status === IS._1);
  isSent = computed(() => this.invoice()?.status === IS._2);
  isPaid = computed(() => this.invoice()?.status === IS._3);
  isPartial = computed(() => this.invoice()?.status === IS._4);
  isOverdue = computed(() => this.invoice()?.status === IS._5);
  isCancelled = computed(() => this.invoice()?.status === IS._6);
  canRecordPayment = computed(() => !this.isPaid() && !this.isCancelled());
  canApplyDiscount = computed(() => this.isDraft());

  paymentMethodKeys = [
    { label: 'نقداً (كاش)', value: PaymentMethod._1 },
    { label: 'بطاقة بنكية', value: PaymentMethod._2 },
    { label: 'تحويل بنكي', value: PaymentMethod._4 },
    { label: 'تأمين طبي', value: PaymentMethod._3 },
  ];

  async ngOnInit() {
    this.invoiceId = this.route.snapshot.paramMap.get('id')!;
    await this.loadInvoice();
  }

  private async loadInvoice() {
    this.isLoading.set(true);
    try {
      const result = await firstValueFrom(this.invoicesClient.invoicesGET2(this.invoiceId));
      this.invoice.set(result);
      this.paymentAmount.set((result as any).totalAmount ?? 0);
      this.paymentDate.set(new Date().toISOString().substring(0, 10));
    } catch (err) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isLoading.set(false);
    }
  }

  async onApplyDiscount() {
    if (!this.discountAmount() || this.discountAmount() <= 0) return;
    this.isApplyingDiscount.set(true);
    try {
      const command = new ApplyDiscountCommand({
        invoiceId: this.invoiceId,
        discountAmount: this.discountAmount(),
        reason: 'تم التطبيق من لوحة الإدارة',
      });
      await this.invoiceService.applyDiscount(this.invoiceId, command);
      this.notify.success('تم تطبيق الخصم بنجاح.');
      this.discountAmount.set(0);
      await this.loadInvoice();
    } catch (err) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isApplyingDiscount.set(false);
    }
  }

  async onRecordPayment() {
    if (!this.paymentAmount() || this.paymentAmount() <= 0) return;
    this.isProcessingPayment.set(true);
    try {
      const command = new RecordPaymentCommand({
        invoiceId: this.invoiceId,
        amount: this.paymentAmount(),
        paymentMethod: this.paymentMethod(),
        notes: this.paymentNote() || undefined,
      });
      await this.invoiceService.recordPayment(this.invoiceId, command);
      await this.loadInvoice();
      if (this.invoiceService.isFullyPaid(this.invoice())) {
        this.notify.success('تم سداد الفاتورة بالكامل.');
      } else {
        const remaining = this.invoiceService.getRemainingBalance(this.invoice());
        this.notify.info(`تم تسجيل دفعة جزئية — المتبقي ${remaining.toLocaleString()} ج.م.`);
      }
      this.showPaymentForm.set(false);
    } catch (err) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isProcessingPayment.set(false);
    }
  }

  async sendInvoice() {
    this.notify.success(`تم إرسال الفاتورة رقم #${this.invoice()?.invoiceNumber || ''} لبريد المريض.`);
  }

  async cancelInvoice() {
    if (!confirm('هل أنت متأكد من إلغاء هذه الفاتورة؟ لا يمكن التراجع عن هذا الإجراء.')) return;
    try {
      await firstValueFrom(this.invoicesClient.invoicesDELETE(this.invoiceId));
      this.notify.success('تم إلغاء الفاتورة بنجاح.');
      await this.loadInvoice();
    } catch (err) {
      this.apiErrorHandler.handle(err);
    }
  }

  downloadPdf() {
    const inv = this.invoice();
    if (!inv) return;

    const statusNum = typeof inv.status === 'string' ? parseInt(inv.status, 10) : Number(inv.status ?? 0);
    const statusLabel = getInvoiceStatusLabel(invoiceStatusFromNumber(statusNum), 'ar');
    const titleText = this.isPaid() ? 'سند قبض رقمي معتمد — MediQueue EMR' : 'فاتورة خدمات طبية — MediQueue EMR';
    const issuedDate = inv.issuedAt ? new Date(inv.issuedAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' }) : '';
    const subTotal = Number(inv.subTotal ?? 0);
    const taxAmount = Number(inv.taxAmount ?? 0);
    const discountAmount = Number(inv.discountAmount ?? 0);
    const totalAmount = Number(inv.totalAmount ?? 0);
    const paidAmount = Number(inv.paidAmount ?? 0);
    const remaining = Math.max(0, totalAmount - paidAmount);

    const itemsRows = (inv.items ?? []).map((item: any) => {
      const unit = Number(item.unitPrice ?? 0);
      const qty = Number(item.quantity ?? 1);
      return `
        <tr>
          <td>${item.description || 'خدمة طبية'}</td>
          <td style="text-align:center;">${qty}</td>
          <td style="text-align:left;">${unit.toLocaleString()} ج.م</td>
          <td style="text-align:left;font-weight:700;">${(unit * qty).toLocaleString()} ج.م</td>
        </tr>
      `;
    }).join('');

    const w = window.open('', '_blank');
    if (!w) {
      window.print();
      return;
    }

    w.document.write(`
      <html dir="rtl" lang="ar">
      <head>
        <title>فاتورة رقم #${inv.invoiceNumber || ''} — MediQueue</title>
        <style>
          body { font-family: 'Cairo', 'Segoe UI', Tahoma, sans-serif; padding: 36px; max-width: 780px; margin: auto; color: #0f172a; line-height: 1.7; background: #fff; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #0D9488; padding-bottom: 18px; margin-bottom: 24px; }
          .brand { font-size: 22px; font-weight: 900; color: #0D9488; }
          .badge { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; background: #ccfbf1; color: #0f766e; }
          .meta { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 18px; margin-bottom: 24px; font-size: 14px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 14px; }
          th { background: #0f172a; color: #fff; padding: 10px 12px; text-align: right; font-size: 13px; }
          td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; }
          .totals { max-width: 320px; margin-right: auto; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 18px; font-size: 14px; }
          .totals-row { display: flex; justify-content: space-between; margin-bottom: 8px; }
          .totals-final { border-top: 2px solid #0D9488; padding-top: 10px; margin-top: 8px; font-size: 16px; font-weight: 900; color: #0D9488; }
          .footer { margin-top: 36px; padding-top: 16px; border-top: 1px dashed #cbd5e1; text-align: center; color: #64748b; font-size: 12px; }
          @media print { body { margin: 0; padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand">${titleText}</div>
            <div style="margin-top:4px;font-size:14px;">رقم الفاتورة: <strong dir="ltr">#${inv.invoiceNumber || ''}</strong></div>
          </div>
          <div style="text-align:left;">
            <span class="badge">${statusLabel}</span>
            <div style="font-size:13px;color:#475569;margin-top:6px;">${issuedDate}</div>
          </div>
        </div>
        <div class="meta">
          <div><strong>اسم المريض:</strong> ${inv.patientName || '—'}</div>
          <div><strong>حالة السداد:</strong> ${statusLabel}</div>
        </div>
        ${itemsRows ? `
          <table>
            <thead>
              <tr>
                <th>البيان / الخدمة</th>
                <th style="text-align:center;">الكمية</th>
                <th style="text-align:left;">سعر الوحدة</th>
                <th style="text-align:left;">الإجمالي</th>
              </tr>
            </thead>
            <tbody>${itemsRows}</tbody>
          </table>
        ` : ''}
        <div class="totals">
          <div class="totals-row"><span>الإجمالي الفرعي</span><span>${subTotal.toLocaleString()} ج.م</span></div>
          ${taxAmount ? `<div class="totals-row"><span>الضريبة (14%)</span><span>${taxAmount.toLocaleString()} ج.م</span></div>` : ''}
          ${discountAmount ? `<div class="totals-row" style="color:#059669;"><span>الخصم</span><span>-${discountAmount.toLocaleString()} ج.م</span></div>` : ''}
          <div class="totals-row totals-final"><span>الإجمالي المستحق</span><span>${totalAmount.toLocaleString()} ج.م</span></div>
          ${paidAmount ? `<div class="totals-row" style="color:#059669;margin-top:8px;"><span>المدفوع</span><span>${paidAmount.toLocaleString()} ج.م</span></div>` : ''}
          ${remaining > 0 ? `<div class="totals-row" style="color:#e11d48;font-weight:700;"><span>المتبقي للسداد</span><span>${remaining.toLocaleString()} ج.م</span></div>` : ''}
        </div>
        <div class="footer">
          صدرت هذه الفاتورة إلكترونياً عبر منظومة MediQueue EMR لإدارة العيادات
        </div>
        <script>window.print();window.close();</script>
      </body>
      </html>
    `);
    w.document.close();
  }
}
