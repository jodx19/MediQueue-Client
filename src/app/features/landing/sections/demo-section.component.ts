import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, OnInit, input, signal, viewChildren } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';
import type { LandingCopy } from '../data/landing.copy';
import { LpSectionComponent } from '../ui/lp-section.component';
import { LpEyebrowComponent } from '../ui/lp-eyebrow.component';
import { DemoPatientPanelComponent } from './demo-patient-panel.component';
import { DemoQueuePanelComponent } from './demo-queue-panel.component';
import { DemoEmrPanelComponent } from './demo-emr-panel.component';
import { DemoBillingPanelComponent } from './demo-billing-panel.component';

export type DemoTab = 'patient' | 'queue' | 'emr' | 'billing';

@Component({
  selector: 'app-demo-section',
  standalone: true,
  imports: [
    LucideAngularModule,
    ScrollRevealDirective,
    LpSectionComponent,
    LpEyebrowComponent,
    DemoPatientPanelComponent,
    DemoQueuePanelComponent,
    DemoEmrPanelComponent,
    DemoBillingPanelComponent,
  ],
  templateUrl: './demo-section.component.html',
  styleUrls: ['../landing.shared.scss'],
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoSectionComponent implements OnInit, OnDestroy {
  readonly t = input.required<LandingCopy>();

  readonly tabOrder: readonly DemoTab[] = ['patient', 'queue', 'emr', 'billing'];
  readonly activeDemoTab = signal<DemoTab>('patient');
  readonly autoPlay = signal(true);

  private readonly tabButtons = viewChildren<ElementRef<HTMLButtonElement>>('tabBtn');
  private timerId: ReturnType<typeof setInterval> | null = null;

    ngOnInit() {
      if (typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.timerId = setInterval(() => {
          if (!this.autoPlay()) return;
          const nextIdx = (this.tabOrder.indexOf(this.activeDemoTab()) + 1) % this.tabOrder.length;
          this.activeDemoTab.set(this.tabOrder[nextIdx]);
        }, 5500);
      }
    }

    ngOnDestroy() {
      if (this.timerId !== null) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
    }

    setDemoTab(tab: DemoTab, manual = true) {
      this.activeDemoTab.set(tab);
      if (manual) this.autoPlay.set(false);
    }

    pauseAutoPlay() {
      this.autoPlay.set(false);
    }

    onTabKeydown(event: KeyboardEvent, current: DemoTab) {
      const idx = this.tabOrder.indexOf(current);
      const isRtl = this.t().isAr;
      let nextIdx: number | null = null;

      if (event.key === 'ArrowRight') {
        nextIdx = isRtl
          ? (idx - 1 + this.tabOrder.length) % this.tabOrder.length
          : (idx + 1) % this.tabOrder.length;
      } else if (event.key === 'ArrowLeft') {
        nextIdx = isRtl
          ? (idx + 1) % this.tabOrder.length
          : (idx - 1 + this.tabOrder.length) % this.tabOrder.length;
      } else if (event.key === 'Home') {
        nextIdx = 0;
      } else if (event.key === 'End') {
        nextIdx = this.tabOrder.length - 1;
      }

      if (nextIdx === null) return;
      event.preventDefault();
      this.setDemoTab(this.tabOrder[nextIdx], true);
      setTimeout(() => this.tabButtons()[nextIdx]?.nativeElement.focus());
    }
  }
