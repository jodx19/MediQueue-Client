import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type Tone = 'bg' | 'surface' | 'tint' | 'rail';
type Border = 'none' | 'top' | 'bottom' | 'y';

/**
 * Section shell primitive enforcing unified spacing and PDF surface tones.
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
    bg: 'bg-ds-canvas text-ds-ink',
    surface: 'bg-ds-surface text-ds-ink',
    tint: 'bg-ds-primary-tint text-ds-ink',
    rail: 'bg-ds-rail text-white',
  } as const;

    private static readonly BORDER_LIGHT = {
      none: '',
      top: 'border-t border-ds-line',
      bottom: 'border-b border-ds-line',
      y: 'border-y border-ds-line',
    } as const;

    private static readonly BORDER_DARK = {
      none: '',
      top: 'border-t border-ds-rail-hover',
      bottom: 'border-b border-ds-rail-hover',
      y: 'border-y border-ds-rail-hover',
    } as const;

    readonly classes = computed(() => {
      const tone = this.tone();
      const parts: string[] = [
        'py-16 md:py-20 scroll-mt-24 relative',
        LpSectionComponent.TONE[tone],
      ];
      const borderMap = tone === 'rail'
        ? LpSectionComponent.BORDER_DARK
        : LpSectionComponent.BORDER_LIGHT;
      const border = borderMap[this.border()];
      if (border) parts.push(border);
      if (this.overflow()) parts.push('overflow-hidden');
      return parts.join(' ');
    });
  }
