import { ChangeDetectionStrategy, Component, ElementRef, input, signal, viewChildren } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';
import type { LandingCopy } from '../data/landing.copy';
import { LpSectionComponent } from '../ui/lp-section.component';
import { LpSectionHeaderComponent } from '../ui/lp-section-header.component';
import { LpEyebrowComponent } from '../ui/lp-eyebrow.component';
import { DemoPatientPanelComponent } from './demo-patient-panel.component';
import { DemoQueuePanelComponent } from './demo-queue-panel.component';
import { DemoEmrPanelComponent } from './demo-emr-panel.component';

type DemoTab = 'patient' | 'queue' | 'emr';

@Component({
  selector: 'app-demo-section',
  standalone: true,
  imports: [LucideAngularModule, ScrollRevealDirective, LpSectionComponent, LpSectionHeaderComponent, LpEyebrowComponent, DemoPatientPanelComponent, DemoQueuePanelComponent, DemoEmrPanelComponent],
  templateUrl: './demo-section.component.html',
  styleUrls: ['../landing.shared.scss'],
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoSectionComponent {
  readonly t = input.required<LandingCopy>();

  readonly tabOrder: readonly DemoTab[] = ['patient', 'queue', 'emr'];
  readonly activeDemoTab = signal<DemoTab>('patient');

  private readonly tabButtons = viewChildren<ElementRef<HTMLButtonElement>>('tabBtn');

  setDemoTab(tab: DemoTab) {
    this.activeDemoTab.set(tab);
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
    const targetTab = this.tabOrder[nextIdx];
    this.activeDemoTab.set(targetTab);
    setTimeout(() => this.tabButtons()[nextIdx]?.nativeElement.focus());
  }
}
