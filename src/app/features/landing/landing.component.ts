import { Component, OnInit, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { getLandingCopy, type LandingCopy } from './data/landing.copy';
import { NavbarComponent } from './sections/navbar.component';
import { HeroSectionComponent } from './sections/hero-section.component';
import { CorePillarsComponent } from './sections/core-pillars.component';
import { MarqueeShowcaseComponent } from './sections/marquee-showcase.component';
import { DemoSectionComponent } from './sections/demo-section.component';
import { WorkflowShowcaseComponent } from './sections/workflow-showcase.component';
import { SpecialtiesComponent } from './sections/specialties.component';
import { ForClinicsComponent } from './sections/for-clinics.component';
import { PricingComponent } from './sections/pricing.component';
import { FaqComponent } from './sections/faq.component';
import { AppPromoComponent } from './sections/app-promo.component';
import { LandingChatbotComponent } from './sections/landing-chatbot.component';
import { FooterComponent } from './sections/footer.component';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [
    NavbarComponent,
    HeroSectionComponent,
    MarqueeShowcaseComponent,
    CorePillarsComponent,
    DemoSectionComponent,
    WorkflowShowcaseComponent,
    SpecialtiesComponent,
    ForClinicsComponent,
    PricingComponent,
    FaqComponent,
    AppPromoComponent,
    LandingChatbotComponent,
    FooterComponent,
  ],
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.tokens.scss', './landing.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingComponent implements OnInit {
  // ══════════════════════════════════════════════════════
  // LANGUAGE SYSTEM (Primary: Arabic 'ar', Secondary: 'en')
  // ══════════════════════════════════════════════════════
  readonly lang = signal<'ar' | 'en'>('ar');

  // ══════════════════════════════════════════════════════
  // TRANSLATIONS DICTIONARY (Bilingual AR / EN)
  // ══════════════════════════════════════════════════════
  readonly t = computed<LandingCopy>(() => getLandingCopy(this.lang()));

  toggleLanguage() {
    const next = this.lang() === 'ar' ? 'en' : 'ar';
    this.setLanguage(next);
  }

  setLanguage(newLang: 'ar' | 'en') {
    this.lang.set(newLang);
    try {
      localStorage.setItem('mediqueue_lang', newLang);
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
  }
}
