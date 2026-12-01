import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Centered section header (eyebrow projected, title + subtitle as inputs).
 * Reproduces the existing specialties-style header markup 1:1.
 */
@Component({
  selector: 'lp-section-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="text-center max-w-3xl mx-auto mb-14">
      <ng-content />
      <h2 class="text-2xl sm:text-4xl font-black text-white font-cairo">{{ title() }}</h2>
      <p class="text-slate-400 text-sm sm:text-base mt-2">{{ subtitle() }}</p>
    </div>
  `,
  styles: [':host { display: contents; }'],
})
export class LpSectionHeaderComponent {
  readonly title = input.required<string>();
  readonly subtitle = input.required<string>();
}
