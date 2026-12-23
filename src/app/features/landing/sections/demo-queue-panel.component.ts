import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import type { LandingCopy } from '../data/landing.copy';
import { LpCardComponent } from '../ui/lp-card.component';

@Component({
  selector: 'app-demo-queue-panel',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, LpCardComponent],
  templateUrl: './demo-queue-panel.component.html',
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoQueuePanelComponent {
  readonly t = input.required<LandingCopy>();
  readonly activeDemoTab = input.required<string>();
}
