import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import type { LandingCopy, Lang } from '../data/landing.copy';
import { SearchPanelComponent } from './search-panel.component';
import { TrustBadgesComponent } from './trust-badges.component';

@Component({
  selector: 'app-hero-section',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, SearchPanelComponent, TrustBadgesComponent],
  templateUrl: './hero-section.component.html',
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroSectionComponent {
  readonly t = input.required<LandingCopy>();
  readonly lang = input.required<Lang>();
}
