import { ChangeDetectionStrategy, Component, HostListener, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import type { LandingCopy } from '../data/landing.copy';

@Component({
  selector: 'app-promo',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  templateUrl: './app-promo.component.html',
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppPromoComponent {
  readonly t = input.required<LandingCopy>();

  readonly dismissed = signal(false);
  readonly showAppModal = signal(false);
  readonly appWaitlistInput = signal('');
  readonly appWaitlistSubmitted = signal(false);

  dismissBanner() {
    this.dismissed.set(true);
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
