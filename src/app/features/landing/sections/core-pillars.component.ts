import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';
import { getCorePillars, type LandingCopy, type Lang } from '../data/landing.copy';
import { LpSectionComponent } from '../ui/lp-section.component';
import { LpSectionHeaderComponent } from '../ui/lp-section-header.component';
import { LpEyebrowComponent } from '../ui/lp-eyebrow.component';
import { LpIconTileComponent } from '../ui/lp-icon-tile.component';

@Component({
  selector: 'app-core-pillars',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, ScrollRevealDirective, LpSectionComponent, LpSectionHeaderComponent, LpEyebrowComponent, LpIconTileComponent],
  styleUrls: ['../landing.shared.scss'],
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lp-section sectionId="core-pillars" tone="bg" border="bottom">
      <div scrollReveal class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <lp-section-header
          [title]="t().pillars.title"
          [subtitle]="t().pillars.subtitle"
          headingId="core-pillars-title">
          <lp-eyebrow tone="teal">
            <lucide-icon name="sparkles" class="w-3.5 h-3.5"></lucide-icon>
            <span>{{ t().pillars.badge }}</span>
          </lp-eyebrow>
        </lp-section-header>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          @for (pillar of pillars(); track pillar.id) {
          <a [routerLink]="pillar.route"
            class="group bg-ds-surface rounded-2xl p-6 border border-ds-line hover:border-ds-primary/40 shadow-lp-dark-20-50 transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between gap-5">
            <div class="space-y-3">
              <lp-icon-tile tone="teal">
                <lucide-icon [name]="pillar.icon" class="w-5 h-5"></lucide-icon>
              </lp-icon-tile>
              <h3 class="text-[17px] leading-[25.5px] font-semibold text-ds-ink group-hover:text-ds-primary transition-colors">
                {{ pillar.title }}
              </h3>
              <p class="text-[13px] leading-[1.65] text-ds-ink-2">
                {{ pillar.desc }}
              </p>
            </div>
            <div class="pt-3 border-t border-ds-line flex items-center justify-between text-[12px] font-semibold text-ds-primary">
              <span>{{ pillar.routeLabel }}</span>
              <lucide-icon [name]="t().isAr ? 'arrow-left' : 'arrow-right'"
                class="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"></lucide-icon>
            </div>
          </a>
          }
        </div>

      </div>
    </lp-section>
  `,
})
export class CorePillarsComponent {
  readonly t = input.required<LandingCopy>();
  readonly lang = input.required<Lang>();
  readonly pillars = computed(() => getCorePillars(this.lang()));
}
