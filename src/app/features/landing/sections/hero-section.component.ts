import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, input, signal } from '@angular/core';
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
  styleUrls: ['../landing.shared.scss'],
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroSectionComponent implements OnInit, OnDestroy {
  readonly t = input.required<LandingCopy>();
  readonly lang = input.required<Lang>();

  /** Cycles active queue highlight in the live product preview frame when motion is permitted. */
  readonly activeQueueIndex = signal(0);
  private intervalId: ReturnType<typeof setInterval> | null = null;

  ngOnInit() {
    if (typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.intervalId = setInterval(() => {
        this.activeQueueIndex.update(i => (i + 1) % 3);
      }, 3200);
    }
  }

  ngOnDestroy() {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}
