import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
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

  readonly showAppModal = signal(false);
  readonly appWaitlistInput = signal('');
  readonly appWaitlistSubmitted = signal(false);

  openAppModal() {
    this.showAppModal.set(true);
    this.appWaitlistSubmitted.set(false);
  }

  closeAppModal() {
    this.showAppModal.set(false);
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
