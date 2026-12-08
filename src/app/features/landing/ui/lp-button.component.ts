import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type Variant = 'search-submit';

/**
 * Button primitive. Only the variants that already exist in the landing
 * markup are provided; each emits the exact class list of the original button.
 */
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
      'w-full py-3 px-6 rounded-xl font-bold text-base text-lp-text1 bg-lp-teal hover:bg-lp-teal/90 shadow-lp-dark-20-50 transition-transform duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2.5 min-h-[44px]',
  } as const;

  readonly classes = computed(() => LpButtonComponent.VARIANT[this.variant()]);
}
