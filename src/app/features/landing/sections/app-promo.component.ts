import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  ViewChild,
  computed,
  input,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import type { LandingCopy } from '../data/landing.copy';

@Component({
  selector: 'app-promo',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  templateUrl: './app-promo.component.html',
  styles: [
    ':host { display: contents; }',
    /* Entrance only when the visitor did not ask for reduced motion. */
    '@media (prefers-reduced-motion: no-preference) { .promo-pop { animation: promo-pop 180ms ease-out; } }',
    '@keyframes promo-pop { from { opacity: 0; transform: translateY(6px) scale(.96); } to { opacity: 1; transform: none; } }',
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppPromoComponent implements OnDestroy {
  readonly t = input.required<LandingCopy>();

  @ViewChild('promoRoot') private promoRoot?: ElementRef<HTMLElement>;

  readonly dismissed = signal(false);
  readonly showAppModal = signal(false);
  readonly appWaitlistInput = signal('');
  readonly appWaitlistSubmitted = signal(false);

  private readonly pastFirstViewport = signal(false);
  private readonly scrollingDown = signal(false);
  private lastScrollY = 0;
  private scrollFrame = 0;

  /**
   * Not visible at the top of the page (0 overlap with hero CTA/fields),
   * appears after the first viewport and hides again on downward scroll.
   * The host element stays in the DOM (visibility/inert) so a focused FAB
   * never disappears underneath the user's focus.
   */
  readonly promoVisible = computed(() => this.pastFirstViewport() && !this.scrollingDown());

  @HostListener('window:scroll')
  onScroll() {
    if (this.scrollFrame) return;
    this.scrollFrame = requestAnimationFrame(() => {
      this.scrollFrame = 0;
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      const past = y > window.innerHeight;
      const delta = y - this.lastScrollY;
      const down = Math.abs(delta) > 8 ? delta > 0 : this.scrollingDown();
      if (!(past && !down)) {
        this.releaseFocusIfInsidePromo();
      }
      this.pastFirstViewport.set(past);
      if (Math.abs(delta) > 8) this.scrollingDown.set(delta > 0);
      this.lastScrollY = y;
    });
  }

  ngOnDestroy() {
    if (this.scrollFrame) {
      cancelAnimationFrame(this.scrollFrame);
      this.scrollFrame = 0;
    }
  }

  dismissBanner() {
    this.releaseFocusIfInsidePromo();
    this.dismissed.set(true);
  }

  dismissPermanently() {
    this.dismissBanner();
    this.showAppModal.set(false);
  }

  openAppModal() {
    this.showAppModal.set(true);
    this.appWaitlistSubmitted.set(false);
  }

  closeAppModal() {
    this.showAppModal.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.showAppModal()) {
      this.closeAppModal();
    }
  }

  submitAppWaitlist(event?: Event) {
    if (event) event.preventDefault();
    if (this.appWaitlistInput().trim()) {
      this.appWaitlistSubmitted.set(true);
      setTimeout(() => {
        this.showAppModal.set(false);
        this.appWaitlistInput.set('');
        this.appWaitlistSubmitted.set(false);
      }, 3000);
    }
  }

  /** Move focus to the main landmark before the FAB becomes hidden/inert. */
  private releaseFocusIfInsidePromo() {
    const root = this.promoRoot?.nativeElement;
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
