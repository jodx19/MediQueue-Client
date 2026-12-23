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
    /* Gentle continuous float + pulse ring (transform/opacity only), respecting reduced motion. */
    '@media (prefers-reduced-motion: no-preference) {' +
      ' .promo-pop { animation: promo-pop 220ms ease-out, promo-float 3.4s ease-in-out 220ms infinite; }' +
      ' .promo-card-pop { animation: promo-card-pop 160ms ease-out; }' +
      ' .promo-ring::after { content: ""; position: absolute; inset: 0; border-radius: 9999px; border: 2px solid currentColor; opacity: 0; animation: promo-ring 2.6s ease-out infinite; pointer-events: none; }' +
      ' }',
    '@keyframes promo-pop { from { opacity: 0; transform: translateY(6px) scale(.96); } to { opacity: 1; transform: none; } }',
    '@keyframes promo-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }',
    '@keyframes promo-card-pop { from { opacity: 0; transform: translateY(8px) scale(.97); } to { opacity: 1; transform: none; } }',
    '@keyframes promo-ring { 0% { opacity: .55; transform: scale(1); } 100% { opacity: 0; transform: scale(1.65); } }',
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
   * Always visible floating app-coming-soon launcher stacked cleanly above the
   * assistant icon on the left edge so visitors can discover it immediately.
   */
  readonly promoVisible = computed(() => true);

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
