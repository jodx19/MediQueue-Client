import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';
import { getWorkflowSteps, type LandingCopy, type Lang } from '../data/landing.copy';
import { LpSectionComponent } from '../ui/lp-section.component';
import { LpSectionHeaderComponent } from '../ui/lp-section-header.component';
import { LpEyebrowComponent } from '../ui/lp-eyebrow.component';

@Component({
  selector: 'app-workflow-showcase',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, ScrollRevealDirective, LpSectionComponent, LpSectionHeaderComponent, LpEyebrowComponent],
  styleUrls: ['../landing.shared.scss'],
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lp-section sectionId="workflow-showcase" tone="bg" border="bottom">
      <div scrollReveal class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" (mouseenter)="pauseCycle()">

        <lp-section-header
          [title]="t().workflow.title"
          [subtitle]="t().workflow.subtitle"
          headingId="workflow-showcase-title">
          <lp-eyebrow tone="teal">
            <lucide-icon name="activity" class="w-3.5 h-3.5"></lucide-icon>
            <span>{{ t().workflow.badge }}</span>
          </lp-eyebrow>
        </lp-section-header>

        <!-- Animated 4-Stage Journey Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          @for (step of steps(); track step.id; let i = $index) {
          <button type="button"
            (click)="selectStep(i)"
            [class]="'text-start rounded-2xl p-5 border transition-all duration-200 flex flex-col justify-between gap-4 relative overflow-hidden ' +
              (activeIndex() === i
                ? 'bg-ds-surface border-ds-primary shadow-lp-dark-20-50 -translate-y-0.5'
                : 'bg-ds-surface/80 border-ds-line hover:border-ds-line-strong')">

            @if (activeIndex() === i) {
              <span class="absolute top-0 inset-x-0 h-1 bg-ds-primary"></span>
            }

            <div class="space-y-3">
              <div class="flex items-center justify-between gap-2">
                <span [class]="'px-2.5 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ' +
                  (activeIndex() === i ? 'bg-ds-primary text-white' : 'bg-ds-sunken text-ds-ink-3')" dir="ltr">
                  <bdi>{{ step.step }}</bdi>
                </span>
                <span class="text-[11px] font-semibold text-ds-primary bg-ds-primary-tint px-2.5 py-0.5 rounded-full">
                  {{ step.badge }}
                </span>
              </div>

              <div class="flex items-center gap-2.5">
                <div class="w-9 h-9 rounded-xl bg-ds-primary-tint text-ds-primary flex items-center justify-center flex-shrink-0">
                  <lucide-icon [name]="step.icon" class="w-4 h-4"></lucide-icon>
                </div>
                <h3 class="text-[15px] font-semibold text-ds-ink">{{ step.title }}</h3>
              </div>

              <p class="text-[13px] leading-[1.65] text-ds-ink-2">{{ step.desc }}</p>
            </div>

            <!-- Live Event Preview Pill inside the active step -->
            <div class="pt-3 border-t border-ds-line flex items-center justify-between gap-2 w-full">
              <span class="text-[11px] font-medium text-ds-ink-3 truncate">{{ step.sampleTitle }}</span>
              <span class="ds-pill bg-ds-st-clinic-bg text-ds-st-clinic-ink">{{ step.samplePill }}</span>
            </div>
          </button>
          }
        </div>

        <!-- Active Stage Live Detail Strip -->
        @if (activeStep(); as current) {
        <div class="mt-6 rounded-2xl bg-ds-surface border border-ds-line p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-soft">
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-ds-primary lp-pulse-ring"></span>
              <span class="text-[12px] font-semibold text-ds-primary">{{ current.badge }}</span>
            </div>
            <p class="text-[16px] font-semibold text-ds-ink">{{ current.sampleTitle }}</p>
            <p class="text-[13px] text-ds-ink-2">{{ current.sampleMeta }}</p>
          </div>

          <a [routerLink]="current.route"
            class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-ds-primary hover:bg-ds-primary-hover text-white text-[13px] font-semibold transition-colors whitespace-nowrap min-h-[44px]">
            <span>{{ current.routeLabel }}</span>
            <lucide-icon [name]="t().isAr ? 'arrow-left' : 'arrow-right'" class="w-4 h-4"></lucide-icon>
          </a>
        </div>
        }

      </div>
    </lp-section>
  `,
})
export class WorkflowShowcaseComponent implements OnInit, OnDestroy {
  readonly t = input.required<LandingCopy>();
  readonly lang = input.required<Lang>();

  readonly steps = computed(() => getWorkflowSteps(this.lang()));
  readonly activeIndex = signal(0);
  readonly activeStep = computed(() => this.steps()[this.activeIndex()]);

  private autoCycle = true;
  private timerId: ReturnType<typeof setInterval> | null = null;

  ngOnInit() {
    if (typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.timerId = setInterval(() => {
        if (!this.autoCycle) return;
        this.activeIndex.update(idx => (idx + 1) % 4);
      }, 4200);
    }
  }

  ngOnDestroy() {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  selectStep(index: number) {
    this.autoCycle = false;
    this.activeIndex.set(index);
  }

  pauseCycle() {
    this.autoCycle = false;
  }
}
