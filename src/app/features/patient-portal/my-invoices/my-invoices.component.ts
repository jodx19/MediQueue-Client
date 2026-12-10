import { Component, OnInit, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { AuthService } from '../../../core/auth/auth.service';
import { SignalRService } from '../../../core/services/signalr.service';
import {
  InvoicesClient,
  InvoiceDto,
  InvoiceStatus
} from '../../../core/api/mediqueue-api';

const IS = InvoiceStatus;

@Component({
  selector: 'app-my-invoices',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './my-invoices.component.html',
})
export class MyInvoicesComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly invoicesClient = inject(InvoicesClient);
  private readonly signalr = inject(SignalRService);

  isLoading = signal(true);
  invoices = signal<InvoiceDto[]>([]);
  activeFilter = signal<'all' | 'unpaid' | 'paid'>('all');

  constructor() {
    effect(() => {
      const paid = this.signalr.onInvoicePaid();
      if (paid) {
        this.loadInvoices();
      }
    });
  }

  // Payment Modal State
  showPayModal = signal(false);
  selectedInvoice = signal<InvoiceDto | null>(null);
  isSubmitting = signal(false);
  errorMsg = signal('');
  successMsg = signal('');
  noticeMsg = signal('');

  private isUnpaid(inv: InvoiceDto): boolean {
    return inv.status === IS._1 || inv.status === IS._2 || inv.status === IS._3 || inv.status === IS._5;
  }

  private isPaid(inv: InvoiceDto): boolean {
    return inv.status === IS._4;
  }

  private getOutstanding(inv: InvoiceDto): number {
    return inv.remainingAmount ?? ((inv.totalAmount ?? 0) - (inv.paidAmount ?? 0));
  }

  totalOutstanding = computed(() =>
    this.invoices()
      .filter(inv => this.isUnpaid(inv))
      .reduce((sum, inv) => sum + this.getOutstanding(inv), 0)
  );

  unpaidCount = computed(() =>
    this.invoices().filter(inv => this.isUnpaid(inv)).length
  );

  paidCount = computed(() =>
    this.invoices().filter(inv => this.isPaid(inv)).length
  );

  filteredInvoices = computed(() => {
    const list = this.invoices();
    const filter = this.activeFilter();
    return list.filter(inv => {
      if (filter === 'unpaid') return this.isUnpaid(inv);
      if (filter === 'paid')   return this.isPaid(inv);
      return true;
    }).sort((a, b) => new Date(b.dueDate!).getTime() - new Date(a.dueDate!).getTime());
  });

  ngOnInit() {
    this.loadInvoices();
    const paymentResult = new URLSearchParams(window.location.search).get('payment');
    if (paymentResult === 'success') {
      this.noticeMsg.set('تم استلام نتيجة الدفع من بوابة الدفع. سيتم تحديث الفاتورة تلقائياً بعد تأكيد العملية.');
    } else if (paymentResult === 'cancelled') {
      this.errorMsg.set('تم إلغاء عملية الدفع. يمكنك المحاولة مرة أخرى في أي وقت.');
    }
  }

  loadInvoices() {
    const patientId = this.auth.currentUser()?.patientId;
    if (!patientId) { this.isLoading.set(false); return; }
    this.isLoading.set(true);
    this.invoicesClient.patient3(patientId, 1, 100).subscribe({
      next: (res: any) => {
        if (res?.items) this.invoices.set(res.items);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  openPaymentModal(invoice: InvoiceDto) {
    this.selectedInvoice.set(invoice);
    this.errorMsg.set('');
    this.successMsg.set('');
    this.showPayModal.set(true);
  }

  closePaymentModal() {
    this.showPayModal.set(false);
    this.selectedInvoice.set(null);
  }

  getOutstandingAmount(inv: InvoiceDto): number {
    return this.getOutstanding(inv);
  }

  needsPayment(inv: InvoiceDto): boolean {
    return this.isUnpaid(inv);
  }

  onPaySubmit() {
    const inv = this.selectedInvoice();
    if (!inv?.id) return;

    this.isSubmitting.set(true);
    this.errorMsg.set('');

    // Patients never post a payment directly (that endpoint is staff-only).
    // Create a hosted checkout session and let the provider handle card data.
    const user = this.auth.currentUser();
    const origin = window.location.origin;
    this.invoicesClient.createPaymentSession(inv.id, {
      patientName: user?.name ?? '',
      patientEmail: user?.email ?? '',
      successUrl: `${origin}/my-invoices?payment=success&invoice=${inv.id}`,
      cancelUrl: `${origin}/my-invoices?payment=cancelled&invoice=${inv.id}`
    }).subscribe({
      next: (res) => {
        if (res?.checkoutUrl) {
          window.location.href = res.checkoutUrl;
        } else {
          this.errorMsg.set('تعذر إنشاء جلسة الدفع. يرجى المحاولة مرة أخرى.');
          this.isSubmitting.set(false);
        }
      },
      error: (err: any) => {
        this.errorMsg.set(err?.error?.detail || err?.error?.message || 'تعذر بدء عملية الدفع. يرجى المحاولة مرة أخرى.');
        this.isSubmitting.set(false);
      }
    });
  }

  getStatusLabel(status: InvoiceStatus | undefined): string {
    switch (status) {
      case IS._1: return 'مسودة';
      case IS._2: return 'غير مدفوعة';
      case IS._3: return 'مدفوعة جزئياً';
      case IS._4: return 'مدفوعة';
      case IS._5: return 'متأخرة السداد';
      case IS._6: return 'ملغاة';
      default: return 'غير محدد';
    }
  }

  getSeverityClass(status: InvoiceStatus | undefined): string {
    switch (status) {
      case IS._4: return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case IS._3: return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      case IS._2:
      case IS._5: return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
      case IS._6: return 'bg-mq-700/50 text-mq-s400 border border-mq-700';
      default: return 'bg-mq-700 text-mq-s300';
    }
  }
}
