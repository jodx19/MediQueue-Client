import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import type { LandingCopy } from '../data/landing.copy';
import { LpIconTileComponent } from '../ui/lp-icon-tile.component';

@Component({
  selector: 'app-trust-badges',
  standalone: true,
  imports: [LucideAngularModule, LpIconTileComponent],
  templateUrl: './trust-badges.component.html',
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrustBadgesComponent {
  readonly t = input.required<LandingCopy>();
}
