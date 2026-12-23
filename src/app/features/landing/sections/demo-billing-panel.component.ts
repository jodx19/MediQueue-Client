import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import type { LandingCopy } from '../data/landing.copy';
import { LpCardComponent } from '../ui/lp-card.component';

@Component({
  selector: 'app-demo-billing-panel',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, LpCardComponent],
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div role="tabpanel" id="demo-panel-billing" aria-labelledby="demo-tab-billing" [hidden]="activeDemoTab() !== 'billing'">
      <div class="space-y-4 lp-stage-enter">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-[18px] font-semibold text-ds-ink">
              {{ t().isAr ? 'الفواتير، التقارير، وبوابة المريض المستقلة' : 'EGP Invoicing, Reports & Patient Portal' }}
            </h3>
            <p class="text-[12px] text-ds-ink-3">
              {{ t().isAr ? 'بنود الفاتورة وتحصيل الدفعات + وصول فوري للمريض إلى زياراته وروشتته' : 'Itemized billing + direct patient access to visits and prescriptions' }}
            </p>
          </div>
          <a routerLink="/auth/patient-login"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-ds-primary hover:bg-ds-primary-hover text-white text-[12px] font-semibold min-h-[36px]">
            <span>{{ t().isAr ? 'بوابة المريض' : 'Patient Portal' }}</span>
            <lucide-icon [name]="t().isAr ? 'arrow-left' : 'arrow-right'" class="w-3.5 h-3.5"></lucide-icon>
          </a>
        </div>

        <lp-card variant="panel-3">
          <div class="flex items-center justify-between pb-2.5 border-b border-ds-line">
            <div>
              <span class="text-[13px] font-semibold text-ds-ink font-mono" dir="ltr"><bdi>INV-2026-2419</bdi></span>
              <span class="text-[11px] text-ds-ink-3 block">{{ t().isAr ? 'مريم سامي عبد الله · د. محمود الصافي' : 'Mariam Samy · Dr. Mahmoud' }}</span>
            </div>
            <span class="ds-pill bg-ds-st-part-bg text-ds-st-part-ink">
              <span class="ds-pill-dot bg-ds-st-part-ink"></span>
              {{ t().isAr ? 'مدفوعة جزئياً' : 'Partial' }}
            </span>
          </div>

          <div class="grid grid-cols-3 gap-2.5">
            <div class="p-2.5 rounded-xl bg-ds-canvas border border-ds-line">
              <span class="text-[11px] text-ds-ink-3 block">{{ t().isAr ? 'الإجمالي' : 'Total' }}</span>
              <span class="text-[15px] font-semibold text-ds-ink tabular-nums"><bdi>1,250</bdi> {{ t().isAr ? 'ج.م' : 'EGP' }}</span>
            </div>
            <div class="p-2.5 rounded-xl bg-ds-st-done-bg/60 border border-ds-line">
              <span class="text-[11px] text-ds-st-done-ink block">{{ t().isAr ? 'المدفوع' : 'Paid' }}</span>
              <span class="text-[15px] font-semibold text-ds-st-done-ink tabular-nums"><bdi>500</bdi> {{ t().isAr ? 'ج.م' : 'EGP' }}</span>
            </div>
            <div class="p-2.5 rounded-xl bg-ds-st-late-bg/60 border border-ds-line">
              <span class="text-[11px] text-ds-st-late-ink block">{{ t().isAr ? 'المتبقي' : 'Remaining' }}</span>
              <span class="text-[15px] font-semibold text-ds-st-late-ink tabular-nums"><bdi>750</bdi> {{ t().isAr ? 'ج.م' : 'EGP' }}</span>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 pt-1 text-[12px]">
            <span class="text-ds-primary font-semibold flex items-center gap-1.5">
              <lucide-icon name="circle-check" class="w-4 h-4"></lucide-icon>
              {{ t().isAr ? 'تم إشعار المريض بالروشتة والفاتورة في /my-portal' : 'Patient notified of Rx & invoice in /my-portal' }}
            </span>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-ds-sunken border border-ds-line text-ds-ink-2 text-[11px] font-semibold">
              <lucide-icon name="download" class="w-3.5 h-3.5"></lucide-icon>
              PDF / Excel / CSV
            </span>
          </div>
        </lp-card>
      </div>
    </div>
  `,
})
export class DemoBillingPanelComponent {
  readonly t = input.required<LandingCopy>();
  readonly activeDemoTab = input.required<string>();
}
