import { Component, HostListener, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';

interface CmdItem {
  id: string;
  label: string;
  subtitle: string;
  icon: string;
  route: string;
  keywords: string;
}

@Component({
  selector: 'app-cmd-k',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, FormsModule],
  template: `
    <!-- Backdrop -->
    @if (isOpen()) {
      <div class="fixed inset-0 bg-ds-rail/55 backdrop-blur-sm z-[9999] flex items-start justify-center pt-[15vh] p-4"
           dir="rtl"
           (click)="close()">
        <!-- Modal -->
        <div class="w-full max-w-xl bg-ds-surface border border-ds-line rounded-2xl shadow-lp-dark-25-80 overflow-hidden"
             (click)="$event.stopPropagation()">
          <!-- Search Input -->
          <div class="flex items-center gap-3 px-5 py-4 border-b border-ds-line">
            <lucide-icon name="search" class="text-ds-ink-3 flex-shrink-0" [size]="18"/>
            <input #searchInput
                   type="text"
                   [(ngModel)]="query"
                   (ngModelChange)="filterItems()"
                   placeholder="بحث سريع عن الصفحات والإجراءات..."
                   class="flex-1 bg-transparent text-ds-ink text-sm placeholder:text-ds-ink-4 outline-none border-none text-right"
                   autofocus/>
            <kbd class="hidden sm:inline-flex items-center px-2 py-1 rounded-lg bg-ds-sunken text-ds-ink-2 text-xs font-mono border border-ds-line">
              ESC
            </kbd>
          </div>

          <!-- Results -->
          <div class="max-h-80 overflow-y-auto custom-scrollbar divide-y divide-ds-line/50">
            @if (filteredItems().length > 0) {
              @for (item of filteredItems(); track item.id; let i = $index) {
                <button (click)="navigate(item)"
                        [ngClass]="{'bg-ds-primary-tint/70': selectedIndex() === i}"
                        class="w-full flex items-center gap-3 px-5 py-3 text-right hover:bg-ds-canvas transition-colors">
                  <lucide-icon [name]="item.icon" class="text-ds-primary flex-shrink-0" [size]="16"/>
                  <span class="text-ds-ink text-sm flex-1 font-medium">{{ item.label }}</span>
                  <span class="text-ds-ink-3 text-xs">{{ item.subtitle }}</span>
                </button>
              }
            } @else {
              <div class="px-5 py-12 text-center">
                <lucide-icon name="search-x" class="text-ds-ink-4 mx-auto mb-2" [size]="24"/>
                <p class="text-ds-ink-2 text-sm">لا توجد نتائج مطابقة</p>
                <p class="text-ds-ink-3 text-xs mt-1">جرّب كلمة بحث أخرى</p>
              </div>
            }
          </div>

          <!-- Footer hints -->
          <div class="flex items-center gap-4 px-5 py-3 border-t border-ds-line bg-ds-canvas">
            <span class="flex items-center gap-1.5 text-ds-ink-3 text-xs">
              <kbd class="px-1.5 py-0.5 rounded bg-ds-surface border border-ds-line text-ds-ink-2 text-[10px] font-mono">↑↓</kbd>
              تنقل
            </span>
            <span class="flex items-center gap-1.5 text-ds-ink-3 text-xs">
              <kbd class="px-1.5 py-0.5 rounded bg-ds-surface border border-ds-line text-ds-ink-2 text-[10px] font-mono">↵</kbd>
              فتح
            </span>
            <span class="flex items-center gap-1.5 text-ds-ink-3 text-xs">
              <kbd class="px-1.5 py-0.5 rounded bg-ds-surface border border-ds-line text-ds-ink-2 text-[10px] font-mono">Esc</kbd>
              إغلاق
            </span>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .custom-scrollbar::-webkit-scrollbar { width: 6px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: #CDD5DA; border-radius: 3px; }
  `]
})
export class CmdKComponent {
  private readonly router = inject(Router);

  isOpen = signal(false);
  query = signal('');
  selectedIndex = signal(0);
  filteredItems = signal<CmdItem[]>([]);

  private readonly allItems: CmdItem[] = [
    { id: 'dashboard', label: 'لوحة التحكم', subtitle: 'الرئيسية والإحصائيات', icon: 'layout-dashboard', route: '/dashboard', keywords: 'لوحة التحكم الرئيسية إحصائيات dashboard home overview stats' },
    { id: 'patients', label: 'المرضى', subtitle: 'قائمة المرضى والتسجيل', icon: 'users', route: '/patients', keywords: 'المرضى مريض سجل قائمة patients list directory register' },
    { id: 'appointments', label: 'المواعيد', subtitle: 'جدول المواعيد والحجوزات', icon: 'calendar', route: '/appointments', keywords: 'المواعيد جدول حجز appointments schedule booking visits' },
    { id: 'book-appointment', label: 'حجز موعد', subtitle: 'موعد جديد لمريض', icon: 'calendar-plus', route: '/appointments/book', keywords: 'حجز موعد جديد new appointment schedule slot' },
    { id: 'clinical-visits', label: 'الزيارات الطبية', subtitle: 'الكشوفات والملفات', icon: 'file-text', route: '/clinical-visits', keywords: 'الزيارات الطبية الكشوفات consultations encounters history' },
    { id: 'invoices', label: 'الفواتير', subtitle: 'الفواتير والمدفوعات', icon: 'receipt', route: '/invoices', keywords: 'الفواتير المدفوعات billing payments revenue' },
    { id: 'invoices-create', label: 'إنشاء فاتورة', subtitle: 'إصدار فاتورة جديدة', icon: 'file-plus', route: '/invoices/create', keywords: 'إنشاء فاتورة جديدة new bill charge' },
    { id: 'revenue', label: 'تقرير الإيرادات', subtitle: 'الأرباح والتحليلات المالية', icon: 'chart-column', route: '/invoices/revenue', keywords: 'تقرير الإيرادات المالية earnings analytics' },
    { id: 'doctors', label: 'الأطباء', subtitle: 'دليل الأطباء والتخصصات', icon: 'stethoscope', route: '/doctors', keywords: 'الأطباء التخصصات physicians specialists' },
    { id: 'my-queue', label: 'طابور الانتظار', subtitle: 'المرضى المنتظرون اليوم', icon: 'list-ordered', route: '/my-queue', keywords: 'طابور الانتظار الكشف waiting patients triage' },
    { id: 'reports', label: 'التقارير والتحليلات', subtitle: 'إحصائيات العيادة', icon: 'chart-column-big', route: '/reports', keywords: 'التقارير الإحصائيات التحليلات statistics insights data' },
    { id: 'settings', label: 'الإعدادات', subtitle: 'تفضيلات النظام والعيادة', icon: 'settings', route: '/settings', keywords: 'الإعدادات التفضيلات configuration preferences' },
    { id: 'super-admin', label: 'إدارة الطاقم', subtitle: 'المستخدمون والصلاحيات', icon: 'shield', route: '/super-admin', keywords: 'إدارة الطاقم الموظفين الصلاحيات admin users roles' },
    { id: 'tenants', label: 'إدارة العيادات', subtitle: 'المستأجرون والاشتراكات', icon: 'building-2', route: '/super-admin/tenants', keywords: 'إدارة العيادات الاشتراكات clinics subscriptions saas' },
  ];

  @HostListener('document:keydown', ['$event'])
  handleKeyboard(event: KeyboardEvent) {
    // Cmd+K or Ctrl+K to open
    if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
      event.preventDefault();
      this.toggle();
      return;
    }

    if (!this.isOpen()) return;

    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        this.close();
        break;
      case 'ArrowDown':
        event.preventDefault();
        this.selectedIndex.update(i => Math.min(i + 1, this.filteredItems().length - 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.selectedIndex.update(i => Math.max(i - 1, 0));
        break;
      case 'Enter':
        event.preventDefault();
        const selected = this.filteredItems()[this.selectedIndex()];
        if (selected) this.navigate(selected);
        break;
    }
  }

  toggle() {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  open() {
    this.isOpen.set(true);
    this.query.set('');
    this.filteredItems.set([...this.allItems]);
    this.selectedIndex.set(0);
  }

  close() {
    this.isOpen.set(false);
  }

  filterItems() {
    const q = this.query().toLowerCase().trim();
    if (!q) {
      this.filteredItems.set([...this.allItems]);
    } else {
      this.filteredItems.set(
        this.allItems.filter(item =>
          item.label.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q) ||
          item.route.toLowerCase().includes(q)
        )
      );
    }
    this.selectedIndex.set(0);
  }

  navigate(item: CmdItem) {
    this.close();
    this.router.navigateByUrl(item.route);
  }
}