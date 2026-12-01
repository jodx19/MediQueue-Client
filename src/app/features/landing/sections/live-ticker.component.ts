import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import type { LandingCopy, LiveActivityItem } from '../data/landing.copy';

@Component({
  selector: 'app-live-ticker',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './live-ticker.component.html',
  styleUrls: ['./live-ticker.component.scss'],
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LiveTickerComponent {
  readonly t = input.required<LandingCopy>();
  readonly liveActivities = input.required<LiveActivityItem[]>();
}
