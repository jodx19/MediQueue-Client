import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Centered section header (eyebrow projected, title + subtitle as inputs).
 * Enforces unified h2 scale and 62ch paragraph measure.
 */
@Component({
  selector: 'lp-section-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="text-center max-w-3xl mx-auto mb-10">
      <ng-content />
      <h2 [id]="headingId() || null" class="text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.35] font-bold text-lp-text1 font-cairo">{{ title() }}</h2>
      <p class="text-lp-text3 text-base mt-2.5 max-w-[62ch] mx-auto">{{ subtitle() }}</p>
    </div>
  `,
  styles: [':host { display: contents; }'],
})
export class LpSectionHeaderComponent {
  readonly title = input.required<string>();
  readonly subtitle = input.required<string>();
  readonly headingId = input<string>('');
}
