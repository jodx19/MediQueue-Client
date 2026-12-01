import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type Tone = 'teal' | 'amber' | 'cyan' | 'purple';

/**
 * 40px rounded icon tile used by the hero trust badges.
 * Class literals mirror the existing markup exactly (Stage 1 / S3).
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
    teal: 'bg-teal-500/20 text-teal-400',
    amber: 'bg-amber-500/20 text-amber-400',
    cyan: 'bg-cyan-500/20 text-cyan-400',
    purple: 'bg-purple-500/20 text-purple-400',
  } as const;

  readonly classes = computed(
    () =>
      `w-10 h-10 rounded-xl ${LpIconTileComponent.TONE[this.tone()]} flex items-center justify-center flex-shrink-0`,
  );
}
