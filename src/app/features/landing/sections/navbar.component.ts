import { ChangeDetectionStrategy, Component, HostListener, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import type { LandingCopy } from '../data/landing.copy';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  templateUrl: './navbar.component.html',
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarComponent {
  readonly t = input.required<LandingCopy>();
  readonly showAnnouncement = input(false);
  readonly langToggle = output<void>();

  // Inline SVG logo gradient stops. Values mirror tailwind lp.teal / lp.sky
  // (single source of truth = tailwind.config.js) and landing.tokens.scss.
  readonly logoTokens = { teal: '#0D9488', sky: '#0284C7' };

  // Scroll state for navbar
  readonly scrolled = signal(false);

  // Mobile menu state
  readonly mobileMenuOpen = signal(false);

  toggleLanguage() {
    this.langToggle.emit();
  }

  @HostListener('window:scroll')
  onScroll() { this.scrolled.set(window.scrollY > 60); }
}
