import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Centered section header supporting light canvas and dark rail bands.
 */
@Component({
  selector: 'lp-section-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="text-center max-w-3xl mx-auto mb-10">
      <ng-content />
      <h2 [id]="headingId() || null"
        [class]="'text-[24px] sm:text-[30px] leading-[1.35] font-semibold tracking-tight ' + (dark() ? 'text-white' : 'text-ds-ink')">
        {{ title() }}
      </h2>
      <p [class]="'text-[15px] leading-[1.65] mt-2.5 max-w-[62ch] mx-auto ' + (dark() ? 'text-ds-rail-ink' : 'text-ds-ink-2')">
        {{ subtitle() }}
      </p>
    </div>
  `,
  styles: [':host { display: contents; }'],
})
export class LpSectionHeaderComponent {
  readonly title = input.required<string>();
  readonly subtitle = input.required<string>();
  readonly headingId = input<string>('');
  readonly dark = input(false);
}
