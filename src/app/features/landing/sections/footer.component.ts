import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { LandingCopy } from '../data/landing.copy';
import { LpLogoComponent } from '../ui/lp-logo.component';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, LpLogoComponent],
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss'],
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterComponent {
  readonly t = input.required<LandingCopy>();
}
