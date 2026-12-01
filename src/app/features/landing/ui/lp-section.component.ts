import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type Tone = 'bg' | 'surface';
type Pad = '20' | '24';
type Border = 'none' | 'top' | 'bottom' | 'y';

/**
 * Section shell primitive. Emits exactly the class list the landing markup
 * already used for its `<section>` elements (Stage 1 / S3).
 * The class literals below must stay literal so Tailwind's content scanner
 * can see them.
 */
@Component({
  selector: 'lp-section',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<section [id]="sectionId()" [class]="classes()"><ng-content /></section>`,
  styles: [':host { display: contents; }'],
})
export class LpSectionComponent {
  readonly sectionId = input.required<string>();
  readonly tone = input<Tone>('bg');
  readonly pad = input<Pad>('20');
  readonly border = input<Border>('none');
  readonly overflow = input(false);

  private static readonly TONE = {
    bg: 'bg-lp-bg',
    surface: 'bg-lp-surface',
  } as const;

  private static readonly PAD = {
    '20': 'py-20',
    '24': 'py-24',
  } as const;

  private static readonly BORDER = {
    none: '',
    top: 'border-t border-white/10',
    bottom: 'border-b border-white/10',
    y: 'border-y border-white/10',
  } as const;

  readonly classes = computed(() => {
    const parts: string[] = [
      LpSectionComponent.PAD[this.pad()],
      LpSectionComponent.TONE[this.tone()],
    ];
    const border = LpSectionComponent.BORDER[this.border()];
    if (border) parts.push(border);
    parts.push('relative');
    if (this.overflow()) parts.push('overflow-hidden');
    return parts.join(' ');
  });
}
