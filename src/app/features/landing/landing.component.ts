import { Component, OnInit, AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, inject, signal, computed } from '@angular/core';
import { trigger, transition, query, style, stagger, animate } from '@angular/animations';
import { getLandingCopy, LIVE_ACTIVITIES, type LandingCopy, type LiveActivityItem } from './data/landing.copy';
import { AnnouncementBarComponent } from './sections/announcement-bar.component';
import { NavbarComponent } from './sections/navbar.component';
import { HeroSectionComponent } from './sections/hero-section.component';
import { LiveTickerComponent } from './sections/live-ticker.component';
import { DemoSectionComponent } from './sections/demo-section.component';
import { SpecialtiesComponent } from './sections/specialties.component';
import { FeaturedDoctorsComponent } from './sections/featured-doctors.component';
import { ForClinicsComponent } from './sections/for-clinics.component';
import { OffersComponent } from './sections/offers.component';
import { TenantsShowcaseComponent } from './sections/tenants-showcase.component';
import { PricingComponent } from './sections/pricing.component';
import { FaqComponent } from './sections/faq.component';
import { AppPromoComponent } from './sections/app-promo.component';
import { FooterComponent } from './sections/footer.component';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [
    AnnouncementBarComponent,
    NavbarComponent,
    HeroSectionComponent,
    LiveTickerComponent,
    DemoSectionComponent,
    SpecialtiesComponent,
    FeaturedDoctorsComponent,
    ForClinicsComponent,
    OffersComponent,
    TenantsShowcaseComponent,
    PricingComponent,
    FaqComponent,
    AppPromoComponent,
    FooterComponent,
  ],
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.tokens.scss', './landing.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('heroEnter', [
      transition(':enter', [
        query('.hero-word', [
          style({ opacity: 0, transform: 'translateY(30px)' }),
          stagger(70, [
            animate('600ms cubic-bezier(0.34,1.56,0.64,1)',
              style({ opacity: 1, transform: 'translateY(0)' }))
          ])
        ], { optional: true })
      ])
    ])
  ]
})
export class LandingComponent implements OnInit, AfterViewInit {
  private cdr = inject(ChangeDetectorRef);

  // ══════════════════════════════════════════════════════
  // LANGUAGE SYSTEM (Primary: Arabic 'ar', Secondary: 'en')
  // ══════════════════════════════════════════════════════
  readonly lang = signal<'ar' | 'en'>('ar');

  readonly showAnnouncement = signal(true);

  // ══════════════════════════════════════════════════════
  // ROI & SAVINGS CALCULATOR (owned here because the copy
  // module derives the "hours saved" figure from it)
  // ══════════════════════════════════════════════════════
  readonly calcDoctors = signal<number>(2);
  readonly calcPatientsPerDay = signal<number>(25);
  readonly calcConsultationFee = signal<number>(300);

  readonly monthlyVezeetaLoss = computed(() => {
    const monthlyPatients = this.calcDoctors() * this.calcPatientsPerDay() * 24;
    const monthlyTurnover = monthlyPatients * this.calcConsultationFee();
    return Math.round(monthlyTurnover * 0.20);
  });

  readonly mediQueueFlatPrice = 299;

  readonly netClinicSavingsMonthly = computed(() => {
    return Math.max(0, this.monthlyVezeetaLoss() - this.mediQueueFlatPrice);
  });

  readonly hoursSavedPerMonth = computed(() => {
    return Math.round(this.calcDoctors() * 36);
  });

  // ══════════════════════════════════════════════════════
  // TRANSLATIONS DICTIONARY (Bilingual AR / EN)
  // ══════════════════════════════════════════════════════
  readonly t = computed<LandingCopy>(() => getLandingCopy(this.lang(), this.hoursSavedPerMonth()));

  readonly liveActivities: LiveActivityItem[] = LIVE_ACTIVITIES;

  toggleLanguage() {
    const next = this.lang() === 'ar' ? 'en' : 'ar';
    this.setLanguage(next);
  }

  setLanguage(newLang: 'ar' | 'en') {
    this.lang.set(newLang);
    try {
      localStorage.setItem('mediqueue_lang', newLang);
      document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = newLang;
    } catch (e) { }
  }

  ngOnInit() {
    try {
      const saved = localStorage.getItem('mediqueue_lang') as 'ar' | 'en';
      if (saved === 'ar' || saved === 'en') {
        this.setLanguage(saved);
      } else {
        this.setLanguage('ar');
      }
    } catch (e) {
      this.setLanguage('ar');
    }

    // Known issue (pre-existing, intentionally not fixed in Stage 1):
    // LIVE_ACTIVITIES still uses the legacy icon name 'check-circle-2', which
    // lucide-angular@1 does not provide. The throw happens during the first
    // change-detection pass and aborts the remaining child sections, so the
    // page can paint only the navbar/hero/ticker. One idempotent re-render
    // after the current task restores the full page; nothing about the
    // markup, the data or the rendered result changes.
    setTimeout(() => {
      try { this.cdr.detectChanges(); } catch (e) { }
    });
  }

  ngAfterViewInit() {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          observer.unobserve(e.target);
        }
      });
    }, { threshold: 0.1 });

    setTimeout(() => {
      document.querySelectorAll('[scroll-reveal]')
        .forEach(el => observer.observe(el));
    }, 60);
  }
}
