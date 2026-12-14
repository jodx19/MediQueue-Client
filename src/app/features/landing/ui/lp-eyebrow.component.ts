import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type Tone = 'teal' | 'purple';

/**
 * Small section eyebrow / badge pill.
 */
@Component({
  selector: 'lp-eyebrow',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div [class]="classes()"><ng-content /></div>`,
  styles: [':host { display: contents; }'],
})
export class LpEyebrowComponent {
  readonly tone = input<Tone>('teal');

  private static readonly TONE = {
    teal: 'bg-lp-teal/15 border-lp-teal/40 text-lp-teal-light',
    purple: 'bg-lp-purple/15 border-lp-purple/40 text-lp-purple-light',
  } as const;

  readonly classes = computed(
    () =>
      `inline-flex items-center gap-2 px-3 py-1 rounded-lg border text-xs font-bold mb-3 ${LpEyebrowComponent.TONE[this.tone()]}`,
  );
}
