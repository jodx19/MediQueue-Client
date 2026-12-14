import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type Tone = 'bg' | 'surface';
type Border = 'none' | 'top' | 'bottom' | 'y';

/**
 * Section shell primitive. Unified py-16 md:py-24 spacing and scroll-mt-24 anchor offset.
 */
@Component({
  selector: 'lp-section',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<section [id]="sectionId()" [attr.aria-labelledby]="sectionId() + '-title'" [class]="classes()"><ng-content /></section>`,
  styles: [':host { display: contents; }'],
})
export class LpSectionComponent {
  readonly sectionId = input.required<string>();
  readonly tone = input<Tone>('bg');
  readonly border = input<Border>('none');
  readonly overflow = input(false);

  private static readonly TONE = {
    bg: 'bg-lp-bg',
    surface: 'bg-lp-surface',
  } as const;

  private static readonly BORDER = {
    none: '',
    top: 'border-t border-white/[0.08]',
    bottom: 'border-b border-white/[0.08]',
    y: 'border-y border-white/[0.08]',
  } as const;

  readonly classes = computed(() => {
    const parts: string[] = [
      'py-16 md:py-24 scroll-mt-24 relative',
      LpSectionComponent.TONE[this.tone()],
    ];
    const border = LpSectionComponent.BORDER[this.border()];
    if (border) parts.push(border);
    if (this.overflow()) parts.push('overflow-hidden');
    return parts.join(' ');
  });
}
