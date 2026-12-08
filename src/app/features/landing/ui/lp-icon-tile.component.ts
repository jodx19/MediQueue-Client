import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type Tone = 'teal' | 'purple';

/**
 * 40px rounded icon tile used across landing cards and badges.
 */
@Component({
  selector: 'lp-icon-tile',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div [class]="classes()"><ng-content /></div>`,
  styles: [':host { display: contents; }'],
})
export class LpIconTileComponent {
  readonly tone = input<Tone>('teal');

  private static readonly TONE = {
    teal: 'bg-lp-teal/15 text-lp-teal-light',
    purple: 'bg-lp-purple/15 text-lp-purple-light',
  } as const;

  readonly classes = computed(
    () =>
      `w-10 h-10 rounded-xl ${LpIconTileComponent.TONE[this.tone()]} flex items-center justify-center flex-shrink-0`,
  );
}
