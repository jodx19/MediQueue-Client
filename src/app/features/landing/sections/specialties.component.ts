import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';
import { getSpecialties, type LandingCopy, type Lang } from '../data/landing.copy';
import { LpSectionComponent } from '../ui/lp-section.component';
import { LpSectionHeaderComponent } from '../ui/lp-section-header.component';
import { LpEyebrowComponent } from '../ui/lp-eyebrow.component';

@Component({
  selector: 'app-specialties',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, ScrollRevealDirective, LpSectionComponent, LpSectionHeaderComponent, LpEyebrowComponent],
  templateUrl: './specialties.component.html',
  styleUrls: ['../landing.shared.scss'],
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpecialtiesComponent {
  readonly t = input.required<LandingCopy>();
  readonly lang = input.required<Lang>();
  readonly specialties = computed(() => getSpecialties(this.lang()));
}
