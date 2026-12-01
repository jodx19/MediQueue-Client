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
      'w-full py-4 px-8 rounded-2xl font-black text-base sm:text-lg text-white bg-gradient-to-l from-teal-500 via-teal-600 to-cyan-600 hover:from-teal-400 hover:to-cyan-500 shadow-lp-teal-10-35 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-3',
  } as const;

  readonly classes = computed(() => LpButtonComponent.VARIANT[this.variant()]);
}
