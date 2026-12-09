import { ChangeDetectionStrategy, Component, HostListener, computed, input, signal } from '@angular/core';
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
export class AppPromoComponent {
  readonly t = input.required<LandingCopy>();

  readonly dismissed = signal(false);
  readonly showAppModal = signal(false);
  readonly appWaitlistInput = signal('');
  readonly appWaitlistSubmitted = signal(false);

  private readonly pastFirstViewport = signal(false);
  private readonly scrollingDown = signal(false);
  private lastScrollY = 0;
  private scrollFrame = 0;

  /**
   * Not rendered at the top of the page (0 overlap with hero CTA/fields),
   * appears after the first viewport and hides again on downward scroll.
   */
  readonly promoVisible = computed(() => this.pastFirstViewport() && !this.scrollingDown());

  @HostListener('window:scroll')
  onScroll() {
    if (this.scrollFrame) return;
    this.scrollFrame = requestAnimationFrame(() => {
      this.scrollFrame = 0;
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      this.pastFirstViewport.set(y > window.innerHeight);
      const delta = y - this.lastScrollY;
      if (Math.abs(delta) > 8) this.scrollingDown.set(delta > 0);
      this.lastScrollY = y;
    });
  }

  dismissBanner() {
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
}
