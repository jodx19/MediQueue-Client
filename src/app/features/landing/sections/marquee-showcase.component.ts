import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';
import type { LandingCopy, Lang } from '../data/landing.copy';
import { LpSectionComponent } from '../ui/lp-section.component';

interface MarqueeFeature {
  icon: string;
  label: string;
  tag: string;
  href: string;
}

@Component({
  selector: 'app-marquee-showcase',
  standalone: true,
  imports: [LucideAngularModule, ScrollRevealDirective, LpSectionComponent],
  styleUrls: ['../landing.shared.scss'],
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lp-section sectionId="capabilities-marquee" tone="tint" border="y" [overflow]="true">
      <div scrollReveal class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div class="space-y-2">
            <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-ds-surface border border-ds-primary/20 text-ds-primary text-[12px] font-semibold">
              <span class="w-2 h-2 rounded-full bg-ds-primary lp-pulse-ring"></span>
              <span>{{ t().isAr ? 'وحدات فعلية داخل المنظومة' : 'Live System Modules' }}</span>
            </span>
            <h2 id="capabilities-marquee-title" class="text-[22px] sm:text-[26px] leading-[1.3] font-semibold text-ds-ink">
              {{ t().isAr ? 'إمكانيات جاهزة لخدمة عيادتك من اليوم الأول' : 'Production Capabilities Built Into Every Clinic' }}
            </h2>
          </div>
          <p class="text-[13px] text-ds-ink-2 max-w-[46ch]">
            {{ t().isAr
              ? 'حرّك المؤشر فوق الشريط لإيقاف الحركة أو اضغط على أي وحدة للانتقال إلى معاينتها التفاعلية.'
              : 'Hover to pause or select any capability card to jump straight to its live tour.' }}
          </p>
        </div>

        <!-- Row 1 (LTR flex direction ensures predictable CSS transform regardless of RTL page dir) -->
        <div class="mq-marquee-viewport py-1" dir="ltr">
          <div class="mq-marquee-track mq-marquee-fwd">
            @for (item of row1(); track item.label) {
            <a [href]="item.href" [attr.dir]="t().dir"
              class="inline-flex items-center gap-3 px-4 py-3 rounded-2xl bg-ds-surface hover:bg-ds-surface border border-ds-primary/15 hover:border-ds-primary/45 shadow-soft transition-all whitespace-nowrap group min-h-[56px]">
              <span class="w-9 h-9 rounded-xl bg-ds-primary-tint text-ds-primary flex items-center justify-center flex-shrink-0 group-hover:bg-ds-primary group-hover:text-white transition-colors">
                <lucide-icon [name]="item.icon" class="w-4 h-4"></lucide-icon>
              </span>
              <span class="text-start">
                <span class="block text-[13px] font-semibold text-ds-ink">{{ item.label }}</span>
                <span class="block text-[11px] text-ds-ink-3">{{ item.tag }}</span>
              </span>
            </a>
            }
            @for (item of row1(); track 'clone1-' + item.label) {
            <a [href]="item.href" [attr.dir]="t().dir" aria-hidden="true" tabindex="-1"
              class="mq-marquee-clone inline-flex items-center gap-3 px-4 py-3 rounded-2xl bg-ds-surface hover:bg-ds-surface border border-ds-primary/15 hover:border-ds-primary/45 shadow-soft transition-all whitespace-nowrap group min-h-[56px]">
              <span class="w-9 h-9 rounded-xl bg-ds-primary-tint text-ds-primary flex items-center justify-center flex-shrink-0 group-hover:bg-ds-primary group-hover:text-white transition-colors">
                <lucide-icon [name]="item.icon" class="w-4 h-4"></lucide-icon>
              </span>
              <span class="text-start">
                <span class="block text-[13px] font-semibold text-ds-ink">{{ item.label }}</span>
                <span class="block text-[11px] text-ds-ink-3">{{ item.tag }}</span>
              </span>
            </a>
            }
          </div>
        </div>

        <!-- Row 2 -->
        <div class="mq-marquee-viewport py-1" dir="ltr">
          <div class="mq-marquee-track mq-marquee-rev">
            @for (item of row2(); track item.label) {
            <a [href]="item.href" [attr.dir]="t().dir"
              class="inline-flex items-center gap-3 px-4 py-3 rounded-2xl bg-ds-surface hover:bg-ds-surface border border-ds-primary/15 hover:border-ds-primary/45 shadow-soft transition-all whitespace-nowrap group min-h-[56px]">
              <span class="w-9 h-9 rounded-xl bg-ds-primary-tint text-ds-primary flex items-center justify-center flex-shrink-0 group-hover:bg-ds-primary group-hover:text-white transition-colors">
                <lucide-icon [name]="item.icon" class="w-4 h-4"></lucide-icon>
              </span>
              <span class="text-start">
                <span class="block text-[13px] font-semibold text-ds-ink">{{ item.label }}</span>
                <span class="block text-[11px] text-ds-ink-3">{{ item.tag }}</span>
              </span>
            </a>
            }
            @for (item of row2(); track 'clone2-' + item.label) {
            <a [href]="item.href" [attr.dir]="t().dir" aria-hidden="true" tabindex="-1"
              class="mq-marquee-clone inline-flex items-center gap-3 px-4 py-3 rounded-2xl bg-ds-surface hover:bg-ds-surface border border-ds-primary/15 hover:border-ds-primary/45 shadow-soft transition-all whitespace-nowrap group min-h-[56px]">
              <span class="w-9 h-9 rounded-xl bg-ds-primary-tint text-ds-primary flex items-center justify-center flex-shrink-0 group-hover:bg-ds-primary group-hover:text-white transition-colors">
                <lucide-icon [name]="item.icon" class="w-4 h-4"></lucide-icon>
              </span>
              <span class="text-start">
                <span class="block text-[13px] font-semibold text-ds-ink">{{ item.label }}</span>
                <span class="block text-[11px] text-ds-ink-3">{{ item.tag }}</span>
              </span>
            </a>
            }
          </div>
        </div>

      </div>
    </lp-section>
  `,
})
export class MarqueeShowcaseComponent {
  readonly t = input.required<LandingCopy>();
  readonly lang = input.required<Lang>();

  readonly row1 = computed<MarqueeFeature[]>(() => {
    const isAr = this.lang() === 'ar';
    return [
      { icon: 'clipboard-check', label: isAr ? 'ملف طبي 9 أقسام EMR' : '9-Tab Clinical EMR', tag: isAr ? 'SOAP + علامات حيوية' : 'SOAP + Vitals', href: '#demo-section' },
      { icon: 'file-text', label: isAr ? 'ترميز تشخيصات ICD-10' : 'ICD-10 Diagnosis Coding', tag: isAr ? 'توثيق سريري دقيق' : 'Structured clinical codes', href: '#demo-section' },
      { icon: 'radio', label: isAr ? 'طابور لحظي عبر SignalR' : 'Real-Time SignalR Queue', tag: isAr ? 'مزامنة بين الاستقبال والطبيب' : 'Live reception-doctor sync', href: '#workflow-showcase' },
      { icon: 'triangle-alert', label: isAr ? 'شريط الحساسية الدوائية الثابت' : 'Pinned Allergy Alert Strip', tag: isAr ? 'ظاهر دائماً أعلى الزيارة' : 'Always visible above tabs', href: '#demo-section' },
      { icon: 'sparkles', label: isAr ? 'فحص تعارض الأدوية بالـ AI' : 'AI Drug Interaction Guard', tag: isAr ? 'دعم قرار للطبيب' : 'Doctor decision support', href: '#demo-section' },
      { icon: 'shield-check', label: isAr ? '5 أدوار صلاحيات RBAC' : '5-Role Clinic Permissions', tag: isAr ? 'إدارة، طبيب، استقبال، مريض، منصة' : 'Admin, Doctor, Reception, Patient', href: '#for-clinics' },
    ];
  });

  readonly row2 = computed<MarqueeFeature[]>(() => {
    const isAr = this.lang() === 'ar';
    return [
      { icon: 'lock', label: isAr ? 'عزل كامل لبيانات كل عيادة' : 'Strict Tenant Isolation', tag: isAr ? 'فصل بيانات وتحديثات كل عيادة' : 'Per-clinic data boundary', href: '#for-clinics' },
      { icon: 'receipt', label: isAr ? 'فوترة وتحصيل بالجنيه EGP' : 'EGP Billing & Partial Pay', tag: isAr ? 'متابعة المدفوع والمتبقي' : 'Paid vs remaining balance', href: '#demo-section' },
      { icon: 'download', label: isAr ? 'تصدير PDF · Excel · CSV' : 'PDF · Excel · CSV Exports', tag: isAr ? 'تقارير إيرادات ومرضى' : 'Revenue & patient exports', href: '#demo-section' },
      { icon: 'history', label: isAr ? 'سجل مراجعة AuditLog شامل' : 'Full Write Audit Log', tag: isAr ? 'توثيق كل عملية مع الفاعل' : 'Actor & timestamp trail', href: '#for-clinics' },
      { icon: 'heart-pulse', label: isAr ? 'بوابة المريض برقم MRN' : 'MRN Patient Portal', tag: isAr ? 'المواعيد، الروشتات، الفواتير' : 'Visits, Rx & Invoices', href: '#core-pillars' },
      { icon: 'gift', label: isAr ? 'تجربة مجانية 14 يوماً' : '14-Day Free Trial', tag: isAr ? 'بدون بطاقة بنكية' : 'No card required', href: '#pricing' },
    ];
  });
}
