import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type Variant = 'panel-3' | 'panel-4';

@Component({
  selector: 'lp-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div [class]="classes()"><ng-content /></div>`,
  styles: [':host { display: contents; }'],
})
export class LpCardComponent {
  readonly variant = input<Variant>('panel-4');
  readonly extra = input('');

  private static readonly VARIANT = {
    'panel-3': 'bg-ds-surface text-ds-ink rounded-2xl p-5 sm:p-6 border border-ds-line shadow-lp-dark-20-50 space-y-3',
    'panel-4': 'bg-ds-surface text-ds-ink rounded-2xl p-5 sm:p-6 border border-ds-line shadow-lp-dark-20-50 space-y-4',
  } as const;

  readonly classes = computed(() => {
    const extra = this.extra();
    const base = LpCardComponent.VARIANT[this.variant()];
    return extra ? `${extra} ${base}` : base;
  });
}
