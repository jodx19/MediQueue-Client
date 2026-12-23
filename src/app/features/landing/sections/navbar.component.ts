import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, HostListener, OnDestroy, PLATFORM_ID, inject, input, output, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import type { LandingCopy } from '../data/landing.copy';
import { LpLogoComponent } from '../ui/lp-logo.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, LpLogoComponent],
  templateUrl: './navbar.component.html',
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarComponent implements OnDestroy {
  readonly t = input.required<LandingCopy>();
  readonly langToggle = output<void>();

  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private scrollFrame = 0;

  readonly scrolled = signal(false);
  readonly mobileMenuOpen = signal(false);

  private readonly menuToggleBtn = viewChild<ElementRef<HTMLButtonElement>>('menuToggleBtn');
  private readonly mobileDrawer = viewChild<ElementRef<HTMLElement>>('mobileDrawer');

  toggleLanguage() {
    this.langToggle.emit();
  }

  toggleMobileMenu() {
    if (this.mobileMenuOpen()) {
      this.closeMobileMenu(true);
    } else {
      this.openMobileMenu();
    }
  }

  openMobileMenu() {
    this.mobileMenuOpen.set(true);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
      setTimeout(() => {
        const firstFocusable = this.getDrawerFocusables()[0];
        firstFocusable?.focus();
      });
    }
  }

  closeMobileMenu(restoreFocus = false) {
    if (!this.mobileMenuOpen()) return;
    this.mobileMenuOpen.set(false);
    this.releaseScrollLock();
    if (restoreFocus) {
      setTimeout(() => this.menuToggleBtn()?.nativeElement.focus());
    }
  }

  @HostListener('window:scroll')
  onScroll() {
    if (!this.isBrowser || this.scrollFrame) return;
    this.scrollFrame = requestAnimationFrame(() => {
      this.scrollFrame = 0;
      this.scrolled.set(window.scrollY > 24);
    });
  }

  @HostListener('document:keydown', ['$event'])
  onDocumentKeydown(event: KeyboardEvent) {
    if (!this.mobileMenuOpen()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeMobileMenu(true);
      return;
    }
    if (event.key === 'Tab') {
      const focusables = this.getDrawerFocusables();
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  ngOnDestroy() {
    if (this.scrollFrame && this.isBrowser) {
      cancelAnimationFrame(this.scrollFrame);
      this.scrollFrame = 0;
    }
    this.releaseScrollLock();
  }

  private releaseScrollLock() {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
  }

  private getDrawerFocusables(): HTMLElement[] {
    const drawer = this.mobileDrawer()?.nativeElement;
    if (!drawer) return [];
    return Array.from(
      drawer.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    );
  }
}
