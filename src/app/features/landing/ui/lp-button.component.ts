import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type Variant = 'search-submit';

@Component({
  selector: 'lp-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button [type]="type()" [class]="classes()"><ng-content /></button>`,
  styles: [':host { display: contents; }'],
})
export class LpButtonComponent {
  readonly variant = input<Variant>('search-submit');
  readonly type = input<'button' | 'submit' | 'reset'>('button');

  private static readonly VARIANT = {
    'search-submit':
    'w-full py-3 px-6 rounded-xl font-semibold text-[14px] text-white bg-ds-primary hover:bg-ds-primary-hover active:bg-ds-primary-press transition-colors duration-150 ease-out flex items-center justify-center gap-2 min-h-[44px]',
  } as const;

  readonly classes = computed(() => LpButtonComponent.VARIANT[this.variant()]);
}
