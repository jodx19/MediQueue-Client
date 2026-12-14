import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';
import { getPricingPlans, type LandingCopy, type Lang } from '../data/landing.copy';
import { LpSectionComponent } from '../ui/lp-section.component';
import { LpSectionHeaderComponent } from '../ui/lp-section-header.component';
import { LpEyebrowComponent } from '../ui/lp-eyebrow.component';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, ScrollRevealDirective, LpSectionComponent, LpSectionHeaderComponent, LpEyebrowComponent],
  templateUrl: './pricing.component.html',
  styleUrls: ['../landing.shared.scss'],
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PricingComponent {
  readonly t = input.required<LandingCopy>();
  readonly lang = input.required<Lang>();
  readonly pricingPlans = computed(() => getPricingPlans(this.lang()));
}
