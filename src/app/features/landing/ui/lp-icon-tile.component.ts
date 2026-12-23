import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type Tone = 'teal' | 'purple' | 'rail';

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
    teal: 'bg-ds-primary-tint text-ds-primary',
    purple: 'bg-ds-st-part-bg text-ds-st-part-ink',
    rail: 'bg-ds-rail-hover text-ds-primary-soft',
  } as const;

  readonly classes = computed(
    () =>
      `w-10 h-10 rounded-xl ${LpIconTileComponent.TONE[this.tone()]} flex items-center justify-center flex-shrink-0`,
  );
}
