import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type Tone = 'teal' | 'amber' | 'rose' | 'cyan';

/**
 * Small section eyebrow / badge pill.
 * Wrapper classes are exactly the ones already used by the landing headers.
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
    teal: 'bg-teal-500/10 border-teal-500/30 text-teal-400',
    amber: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
    rose: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
    cyan: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400',
  } as const;

  readonly classes = computed(
    () =>
      `inline-flex items-center gap-2 px-3 py-1 rounded-lg border text-xs font-bold mb-3 ${LpEyebrowComponent.TONE[this.tone()]}`,
  );
}
