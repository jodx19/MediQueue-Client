import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';
import { getFaqItems, type LandingCopy, type Lang } from '../data/landing.copy';
import { LpSectionComponent } from '../ui/lp-section.component';
import { LpSectionHeaderComponent } from '../ui/lp-section-header.component';
import { LpEyebrowComponent } from '../ui/lp-eyebrow.component';

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [LucideAngularModule, ScrollRevealDirective, LpSectionComponent, LpSectionHeaderComponent, LpEyebrowComponent],
  templateUrl: './faq.component.html',
  styleUrls: ['../landing.shared.scss'],
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FaqComponent {
  readonly t = input.required<LandingCopy>();
  readonly lang = input.required<Lang>();
  readonly faqItems = computed(() => getFaqItems(this.lang()));

  // FAQ accordion owns its own open state.
  readonly openFaqIndex = signal<number | null>(0);
  toggleFaq(index: number) {
    this.openFaqIndex.update(i => i === index ? null : index);
  }
}
