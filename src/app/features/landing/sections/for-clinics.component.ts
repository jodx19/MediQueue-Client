import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import type { LandingCopy } from '../data/landing.copy';

@Component({
  selector: 'app-for-clinics',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  templateUrl: './for-clinics.component.html',
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForClinicsComponent {
  readonly t = input.required<LandingCopy>();
}
