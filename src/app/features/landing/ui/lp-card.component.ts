import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type Variant = 'panel-3' | 'panel-4';

/**
 * Mock-UI panel card used by the interactive demo tabs.
 * Variants are limited to the two spacings that exist in the current markup.
 */
@Component({
  selector: 'lp-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div [class]="classes()"><ng-content /></div>`,
  styles: [':host { display: contents; }'],
})
export class LpCardComponent {
  readonly variant = input<Variant>('panel-4');
  /** Extra layout classes that belong to the consumer (e.g. grid spans). */
  readonly extra = input('');

  private static readonly VARIANT = {
    'panel-3': 'bg-lp-panel rounded-2xl p-6 border border-white/10 shadow-2xl space-y-3',
    'panel-4': 'bg-lp-panel rounded-2xl p-6 border border-white/10 shadow-2xl space-y-4',
  } as const;

  readonly classes = computed(() => {
    const extra = this.extra();
    const base = LpCardComponent.VARIANT[this.variant()];
    return extra ? `${extra} ${base}` : base;
  });
}
