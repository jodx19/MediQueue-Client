import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  computed,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import type { LandingCopy } from '../data/landing.copy';

/** Custom DOM event other widgets (e.g. the assistant) dispatch to open the app card. */
export const OPEN_APP_CARD_EVENT = 'mediqueue:open-app-card';

@Component({
  selector: 'app-promo',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './app-promo.component.html',
  styles: [
    ':host { display: contents; }',
    /* Entrance + 3-cycle pulse ring only when the visitor did not ask for reduced motion (transform/opacity only). */
    '@media (prefers-reduced-motion: no-preference) {' +
      ' .promo-pop { animation: promo-pop 180ms ease-out; }' +
      ' .promo-card-pop { animation: promo-card-pop 160ms ease-out; }' +
      ' .promo-ring::after { content: ""; position: absolute; inset: 0; border-radius: 9999px; border: 2px solid currentColor; opacity: 0; animation: promo-ring 2.2s ease-out 3; pointer-events: none; }' +
      ' }',
    '@keyframes promo-pop { from { opacity: 0; transform: translateY(6px) scale(.96); } to { opacity: 1; transform: none; } }',
    '@keyframes promo-card-pop { from { opacity: 0; transform: translateY(8px) scale(.97); } to { opacity: 1; transform: none; } }',
    '@keyframes promo-ring { 0% { opacity: .55; transform: scale(1); } 100% { opacity: 0; transform: scale(1.7); } }',
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppPromoComponent implements OnInit, OnDestroy {
  readonly t = input.required<LandingCopy>();

  private readonly promoRoot = viewChild<ElementRef<HTMLElement>>('promoRoot');
  private readonly iconBtn = viewChild<ElementRef<HTMLButtonElement>>('iconBtn');
  private readonly closeBtn = viewChild<ElementRef<HTMLButtonElement>>('closeBtn');

  readonly cardOpen = signal(false);

  private readonly pastFirstViewport = signal(false);
  private readonly scrollingDown = signal(false);
  private lastScrollY = 0;
  private scrollFrame = 0;

  /**
   * Not visible at the top of the page (zero overlap with the hero CTAs),
   * appears after the first viewport and hides again on downward scroll.
   * Stays in the DOM (visibility/inert) so a focused icon never vanishes under the user's focus.
   * While its card is open it is always shown.
   */
  readonly promoVisible = computed(
    () => this.cardOpen() || (this.pastFirstViewport() && !this.scrollingDown()),
  );

  private readonly openFromOutside = () => this.openCard();

  ngOnInit() {
    if (typeof document !== 'undefined') {
      document.addEventListener(OPEN_APP_CARD_EVENT, this.openFromOutside);
    }
  }

  ngOnDestroy() {
    if (typeof document !== 'undefined') {
      document.removeEventListener(OPEN_APP_CARD_EVENT, this.openFromOutside);
    }
    if (this.scrollFrame) {
      cancelAnimationFrame(this.scrollFrame);
      this.scrollFrame = 0;
    }
  }

  @HostListener('window:scroll')
  onScroll() {
    if (this.scrollFrame) return;
    this.scrollFrame = requestAnimationFrame(() => {
      this.scrollFrame = 0;
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      const past = y > window.innerHeight;
      const delta = y - this.lastScrollY;
      const down = Math.abs(delta) > 8 ? delta > 0 : this.scrollingDown();
      if (!this.cardOpen() && !(past && !down)) {
        this.releaseFocusIfInsidePromo();
      }
      this.pastFirstViewport.set(past);
      if (Math.abs(delta) > 8) this.scrollingDown.set(delta > 0);
      this.lastScrollY = y;
    });
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.cardOpen()) {
      this.closeCard(true);
    }
  }

  toggleCard() {
    if (this.cardOpen()) {
      this.closeCard(true);
    } else {
      this.openCard();
    }
  }

  openCard() {
    this.cardOpen.set(true);
    setTimeout(() => this.closeBtn()?.nativeElement.focus(), 30);
  }

  closeCard(restoreFocus: boolean) {
    this.cardOpen.set(false);
    if (restoreFocus) {
      setTimeout(() => this.iconBtn()?.nativeElement.focus(), 30);
    }
  }

  /** Move focus to the main landmark before the icon becomes hidden/inert. */
  private releaseFocusIfInsidePromo() {
    const root = this.promoRoot()?.nativeElement;
    const active = document.activeElement;
    if (!root || !active || !root.contains(active)) return;
    const main = document.getElementById('main-content');
    if (main) {
      main.focus({ preventScroll: true });
    } else if (active instanceof HTMLElement) {
      active.blur();
    }
  }
}
