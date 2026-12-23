import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import type { LandingCopy } from '../data/landing.copy';
import { LpCardComponent } from '../ui/lp-card.component';

@Component({
  selector: 'app-demo-patient-panel',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, LpCardComponent],
  templateUrl: './demo-patient-panel.component.html',
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoPatientPanelComponent {
  readonly t = input.required<LandingCopy>();
  readonly activeDemoTab = input.required<string>();
}
