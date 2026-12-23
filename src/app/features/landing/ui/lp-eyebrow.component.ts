import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type Tone = 'teal' | 'purple' | 'rail';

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
    teal: 'bg-ds-primary-tint border-ds-primary/20 text-ds-primary',
    purple: 'bg-ds-st-part-bg border-ds-st-part-ink/20 text-ds-st-part-ink',
    rail: 'bg-ds-rail-hover border-white/15 text-ds-primary-soft',
  } as const;

  readonly classes = computed(
    () =>
    `inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[12px] font-semibold mb-3 ${LpEyebrowComponent.TONE[this.tone()]}`,
  );
}
