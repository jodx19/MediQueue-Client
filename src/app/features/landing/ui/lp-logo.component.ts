import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * MediQueue brand mark: a "Q" ring with a medical cross inside, plus the wordmark.
 * The gradient uses a fixed id; every instance defines the identical gradient,
 * so duplicate ids across instances resolve to the same paint server (no visual conflict).
 */
@Component({
  selector: 'lp-logo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [':host { display: inline-flex; align-items: center; gap: 0.625rem; }'],
  template: `
    <svg viewBox="0 0 40 40" [attr.width]="size()" [attr.height]="size()" aria-hidden="true" focusable="false" class="flex-shrink-0">
      <defs>
        <linearGradient id="mqLogoG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#0D9488" />
          <stop offset="1" stop-color="#2DD4BF" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#mqLogoG)" />
      <circle cx="19" cy="19" r="9.5" fill="none" stroke="#fff" stroke-width="3" />
      <path d="M19 14.5v9M14.5 19h9" stroke="#fff" stroke-width="2.4" stroke-linecap="round" />
      <path d="M26.2 26.2l5 5" stroke="#fff" stroke-width="3" stroke-linecap="round" />
    </svg>
    @if (showWordmark()) {
      <span dir="ltr" class="leading-none whitespace-nowrap">
        <span class="font-semibold text-[18px]" [class]="tone() === 'dark' ? 'text-white' : 'text-ds-ink'">Medi</span><span
          class="font-semibold text-[18px]" [class]="tone() === 'dark' ? 'text-ds-primary-soft' : 'text-ds-primary'">Queue</span>
        @if (tagline()) {
          <span class="block mt-1 text-[11px] font-medium whitespace-nowrap" [class]="tone() === 'dark' ? 'text-ds-rail-ink' : 'text-ds-ink-3'" [attr.dir]="null">{{ tagline() }}</span>
        }
      </span>
    }
  `,
})
export class LpLogoComponent {
  readonly size = input(40);
  readonly tone = input<'light' | 'dark'>('light');
  readonly showWordmark = input(true);
  readonly tagline = input<string | null>(null);
}
