import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import type { LandingCopy } from '../data/landing.copy';
import { LpSectionComponent } from '../ui/lp-section.component';
import { DemoPatientPanelComponent } from './demo-patient-panel.component';
import { DemoQueuePanelComponent } from './demo-queue-panel.component';
import { DemoEmrPanelComponent } from './demo-emr-panel.component';

@Component({
  selector: 'app-demo-section',
  standalone: true,
  imports: [LucideAngularModule, LpSectionComponent, DemoPatientPanelComponent, DemoQueuePanelComponent, DemoEmrPanelComponent],
  templateUrl: './demo-section.component.html',
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoSectionComponent {
  readonly t = input.required<LandingCopy>();

  // The demo tabs own their tab state.
  readonly activeDemoTab = signal<'patient' | 'queue' | 'emr'>('patient');

  setDemoTab(tab: 'patient' | 'queue' | 'emr') {
    this.activeDemoTab.set(tab);
  }
}
