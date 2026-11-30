import { Component, OnInit, OnDestroy, AfterViewInit, HostListener, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { trigger, transition, query, style, stagger, animate } from '@angular/animations';

export interface RegisteredClinic {
  id: string;
  name: string;
  code: string;
  logoText: string;
  specialties: string[];
  city: string;
  district: string;
  doctorsCount: number;
  patientsCount: number;
  rating: number;
  verified: boolean;
  avatarBg: string;
}

export interface FeaturedDoctor {
  id: string;
  name: string;
  title: string;
  specialty: string;
  clinicName: string;
  city: string;
  district: string;
  rating: number;
  reviewsCount: number;
  consultationFee: number;
  discountFee?: number;
  nextSlot: string;
  image: string;
  badges: string[];
}

export interface MedicalSpecialty {
  id: string;
  name: string;
  icon: string;
  clinicsCount: number;
  popularDoctors: string;
  color: string;
  bgLight: string;
}

export interface MedicalOffer {
  id: string;
  title: string;
  clinic: string;
  doctor: string;
  city: string;
  originalPrice: number;
  discountPrice: number;
  discountPercent: number;
  image: string;
  badge: string;
}

export interface LiveActivityItem {
  id: string;
  icon: string;
  iconColor: string;
  textAr: string;
  textEn: string;
  timeAr: string;
  timeEn: string;
}

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive, LucideAngularModule],
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.scss'],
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
export class LandingComponent implements OnInit, AfterViewInit, OnDestroy {
  private router = inject(Router);

  // ══════════════════════════════════════════════════════
  // LANGUAGE SYSTEM (Primary: Arabic 'ar', Secondary: 'en')
  // ══════════════════════════════════════════════════════
  readonly lang = signal<'ar' | 'en'>('ar');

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

  // Live ticker counters
  readonly patientCount = signal(3480);
  readonly doctorCount = signal(140);
  private tickerInterval: any;

  // Scroll state for navbar
  readonly scrolled = signal(false);

  // Mobile menu state
  readonly mobileMenuOpen = signal(false);

  // Announcement bar
  readonly showAnnouncement = signal(true);
  dismissAnnouncement() { this.showAnnouncement.set(false); }

  // Search & Booking bar state
  readonly searchMode = signal<'clinic' | 'telehealth' | 'home'>('clinic');
  readonly searchSpecialty = signal('all');
  readonly searchCity = signal('all');
  readonly searchQuery = signal('');

  // ══════════════════════════════════════════════════════
  // INTERACTIVE PRODUCT DEMO TABS
  // ══════════════════════════════════════════════════════
  readonly activeDemoTab = signal<'patient' | 'queue' | 'emr'>('patient');

  setDemoTab(tab: 'patient' | 'queue' | 'emr') {
    this.activeDemoTab.set(tab);
  }

  // ══════════════════════════════════════════════════════
  // FLOATING MOBILE APP COMING SOON MODAL
  // ══════════════════════════════════════════════════════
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

  // ══════════════════════════════════════════════════════
  // LIVE REAL-TIME STREAMING ACTIVITIES (Marquee)
  // ══════════════════════════════════════════════════════
  readonly liveActivities: LiveActivityItem[] = [
    {
      id: '1',
      icon: 'check-circle-2',
      iconColor: '#10B981',
      textAr: 'تم تأكيد حجز كشف في عيادة النيل للأسنان (د. كريم شريف)',
      textEn: 'Appointment confirmed at Nile Dental Center (Dr. Karim Sherif)',
      timeAr: 'منذ دقيقتين',
      timeEn: '2 min ago'
    },
    {
      id: '2',
      icon: 'building-2',
      iconColor: '#06B6D4',
      textAr: 'انضم مجمع الأمل الطبي التخصصي لشبكة MediQueue المعتمدة',
      textEn: 'Hope Medical Complex joined the MediQueue Network',
      timeAr: 'منذ 8 دقائق',
      timeEn: '8 min ago'
    },
    {
      id: '3',
      icon: 'star',
      iconColor: '#F59E0B',
      textAr: 'تقييم 5.0 ★ لدكتورة سارة الباز من مريضة في الشيخ زايد',
      textEn: '5.0 ★ Review for Dr. Sara El-Baz from patient in Sheikh Zayed',
      timeAr: 'منذ 14 دقيقة',
      timeEn: '14 min ago'
    },
    {
      id: '4',
      icon: 'clock',
      iconColor: '#2DD4BF',
      textAr: 'متوسط وقت انتظار المريض في عيادات كير اليوم: 3 دقائق فقط',
      textEn: 'Average patient wait time today at Care Clinics: 3 minutes',
      timeAr: 'لحظي الآن',
      timeEn: 'Just now'
    },
    {
      id: '5',
      icon: 'zap',
      iconColor: '#A855F7',
      textAr: 'إصدار روشتة طبية إلكترونية فورية في مركز الشفاء للعيون',
      textEn: 'Instant e-prescription issued at Al-Shifa Eye Center',
      timeAr: 'منذ 19 دقيقة',
      timeEn: '19 min ago'
    }
  ];

  // Tenant Quick Direct Access
  readonly tenantDirectCode = signal('');
  readonly tenantDirectError = signal(false);

  // FAQ accordion
  readonly openFaqIndex = signal<number | null>(0);
  toggleFaq(index: number) {
    this.openFaqIndex.update(i => i === index ? null : index);
  }

  // ══════════════════════════════════════════════════════
  // ROI & SAVINGS CALCULATOR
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
  readonly t = computed(() => {
    const isAr = this.lang() === 'ar';
    return {
      isAr,
      dir: isAr ? 'rtl' : 'ltr',
      switchLangText: isAr ? 'English' : 'العربية',
      switchLangFlag: isAr ? '🇺🇸' : '🇪🇬',

      nav: {
        bookDoctor: isAr ? 'احجز طبيباً' : 'Book a Doctor',
        specialties: isAr ? 'التخصصات' : 'Specialties',
        howItWorks: isAr ? 'كيف يعمل النظام' : 'How It Works',
        tenants: isAr ? 'العيادات المسجلة' : 'Partner Clinics',
        doctors: isAr ? 'نخبة الأطباء' : 'Top Doctors',
        offers: isAr ? 'العروض الطبية' : 'Medical Offers',
        forClinics: isAr ? 'للأطباء والعيادات' : 'For Clinics',
        pricing: isAr ? 'الأسعار' : 'Pricing',
        faq: isAr ? 'الأسئلة الشائعة' : 'FAQ',
        bookVisit: isAr ? 'حجز موعد' : 'Book Visit',
        clinicLogin: isAr ? 'دخول العيادات' : 'Clinic Login',
        registerClinic: isAr ? 'سجّل عيادتك مجاناً' : 'Register Clinic Free',
      },

      announcement: {
        badge: isAr ? '🎉 إطلاق رسمي' : '🎉 NEW RELEASE',
        text: isAr
          ? 'نظام ميديكيو 2.0 متاح الآن للعيادات والمراكز الطبية — بدون أي عمولة على الكشوفات!'
          : 'MediQueue 2.0 is now live for multi-specialty clinics — 0% commission on patient bookings!',
        cta: isAr ? 'سجّل عيادتك مجاناً ←' : 'Start Free Trial →',
        support: isAr ? 'الدعم والحجز الفوري: 19820' : 'Instant Booking: 19820',
        doctorPortal: isAr ? 'بوابة الأطباء' : 'Doctor Portal',
      },

      hero: {
        badge: isAr
          ? 'المنظومة الطبية الرقمية الأولى المعتمدة في مصر'
          : '#1 Certified Digital Healthcare System in Egypt',
        title1: isAr ? 'رعايتك الصحية أسرع وأسهل..' : 'Your Healthcare, Faster & Easier..',
        title2: isAr ? 'احجز أفضل دكتور في ثوانٍ' : 'Book Top Rated Doctors in Seconds',
        subtitle: isAr
          ? 'ابحث واحجز موعدك الطبي مع كبار الأطباء والاستشاريين في أكثر من 50 عيادة ومركز طبي معتمد، أو أدر عيادتك بنظام سحابي ذكي يُلغي عمولات الحجز نهائياً.'
          : 'Book appointments with leading certified consultants across 50+ clinics, or manage your clinic with a smart cloud system that eliminates booking commissions.',
        tabClinic: isAr ? 'كشف في العيادة' : 'Clinic Visit',
        tabTelehealth: isAr ? 'استشارة فيديو أونلاين' : 'Telehealth Video',
        tabHome: isAr ? 'زيارة منزلية' : 'Home Visit',
        specialtyLabel: isAr ? 'التخصص الطبي' : 'Medical Specialty',
        specialtyAll: isAr ? 'كل التخصصات الطبية' : 'All Medical Specialties',
        cityLabel: isAr ? 'المحافظة أو المدينة' : 'City / Governorate',
        searchLabel: isAr ? 'اسم الطبيب أو العيادة' : 'Doctor or Clinic Name',
        searchPlaceholder: isAr ? 'مثال: د. أحمد الجيار أو مركز الأمل...' : 'e.g. Dr. Ahmed El-Gazzar or Hope Clinic...',
        searchBtn: isAr ? 'ابحث واحجز كشفك الآن' : 'Search & Book Appointment',

        trust1Title: isAr ? 'حجز مجاني مؤكد' : 'Guaranteed Free Booking',
        trust1Sub: isAr ? 'بدون أي رسوم خفية' : 'Zero hidden charges',
        trust2Title: isAr ? 'تقييم 4.9 ★' : '4.9 ★ Rating',
        trust2Sub: isAr ? 'من أكثر من 50,000 مريض' : 'From 50,000+ patients',
        trust3Title: isAr ? 'أسرع وقت انتظار' : 'Minimal Wait Time',
        trust3Sub: isAr ? 'تنظيم طابور حي فوري' : 'Live digital queue',
        trust4Title: isAr ? 'خصومات حصرية' : 'Exclusive Offers',
        trust4Sub: isAr ? 'تصل إلى 50% على الكشوفات' : 'Up to 50% off visits',
      },

      demo: {
        badge: isAr ? 'إمكانيات المنظومة عملياً' : 'Interactive Platform Tour',
        title: isAr ? 'شاهد كيف يغير MediQueue تجربة الرعاية الصحية' : 'See How MediQueue Revolutionizes Healthcare',
        subtitle: isAr
          ? 'منظومة متكاملة تخدم المريض، والطبيب، وموظف الاستقبال بتناغم فوري وسلاسة تامة'
          : 'An end-to-end cloud platform empowering patients, physicians, and clinic staff seamlessly',
        tabPatient: isAr ? '1. تجربة المريض للحجز' : '1. Patient Booking Experience',
        tabQueue: isAr ? '2. شاشة طابور العيادة الذكي' : '2. Smart Live Clinic Queue',
        tabEmr: isAr ? '3. ملف الطبيب والروشتة EMR' : '3. Doctor EMR & Prescriptions',
      },

      tenants: {
        badge: isAr ? 'العيادات والمراكز الشريكة في المنظومة' : 'Partner Clinics & Verified Centers',
        title: isAr ? 'بوابة العيادات والمراكز المسجلة المعتمدة' : 'Verified Registered Clinics & Tenant Hub',
        subtitle: isAr
          ? 'هل تملك عيادتك حساباً وتننت مستقل (Tenant) على MediQueue؟ ادخل لبوابتك مباشرة أو احجز موعدك في إحدى العيادات الموثقة.'
          : 'Does your clinic have an active tenant workspace on MediQueue? Access your clinic portal directly or book with one of our verified partners.',
        quickLabel: isAr ? 'دخول سريع بكود العيادة (Tenant Code):' : 'Direct Access with Clinic Code (Tenant ID):',
        quickPlaceholder: isAr ? 'كود العيادة، مثلاً: nile-dental' : 'Clinic code, e.g. nile-dental',
        quickBtn: isAr ? 'دخول العيادة' : 'Open Clinic',
        quickError: isAr ? 'يرجى كتابة كود العيادة المسجل' : 'Please enter your clinic code',
        verified: isAr ? 'عيادة معتمدة موثقة' : 'Verified Partner Clinic',
        doctorsCountSuffix: isAr ? 'أطباء معتمدين' : 'doctors',
        patientsCountSuffix: isAr ? 'مريض تمت خدمتهم' : 'patients served',
        bookClinicBtn: isAr ? 'احجز كشفاً بالعيادة' : 'Book at Clinic',
        adminPortalBtn: isAr ? 'بوابة الإدارة' : 'Staff Portal',
        tenantIdLabel: isAr ? 'معرف التننت:' : 'Tenant ID:',
        ctaTitle: isAr ? 'عيادتك غير مسجلة حتى الآن؟' : 'Not Registered Yet?',
        ctaSub: isAr
          ? 'انضم الآن لأكثر من 50 عيادة ومركز طبي معتمد واحصل على نسختك الخاصة من النظام السحابي في 5 دقائق فقط.'
          : 'Join 50+ certified clinics and get your independent cloud clinical OS in just 5 minutes.',
        ctaBtn: isAr ? 'سجّل عيادتك واحصل على Tenant خاص' : 'Register Clinic & Get Your Tenant',
      },

      specialties: {
        badge: isAr ? 'تصفح حسب القسم' : 'Browse by Department',
        title: isAr ? 'التخصصات الطبية الأكثر طلباً وحجزاً' : 'Most In-Demand Medical Specialties',
        subtitle: isAr
          ? 'اختر التخصص الطبي المناسب لعرض أمهر الأطباء والعيادات المتخصصة المتوفرة للحجز الفوري'
          : 'Select a specialty to find top-rated doctors and verified clinics ready for instant booking',
        bookNow: isAr ? 'احجز الآن' : 'Book Now',
        clinicsSuffix: isAr ? 'عيادة' : 'clinics',
      },

      doctors: {
        badge: isAr ? 'أطباء معتمدون وموثقون' : 'Verified Consultants',
        title: isAr ? 'نخبة الأطباء والاستشاريين الأعلى تقييماً' : 'Top-Rated Medical Consultants',
        subtitle: isAr
          ? 'احجز موعد كشفك مع أطباء موثوقين ومقيمين بتجارب حقيقية من آلاف المرضى'
          : 'Book your consultation with verified doctors rated by real patient experiences',
        viewAll: isAr ? 'عرض جميع الأطباء المتاحين' : 'View All Available Doctors',
        feeLabel: isAr ? 'سعر الكشف:' : 'Consultation Fee:',
        currency: isAr ? 'ج.م' : 'EGP',
        bookSlot: isAr ? 'احجز موعداً الآن' : 'Book Appointment',
      },

      offers: {
        badge: isAr ? 'تخفيضات وعروض حصرية' : 'Exclusive Offers & Discounts',
        title: isAr ? 'عروض وباقات العيادات المخفضة' : 'Discounted Clinic Packages',
        subtitle: isAr
          ? 'وفر حتى 50% على خدمات الأسنان، جلسات الليزر والعناية بالبشرة، وفحوصات العيون'
          : 'Save up to 50% on dental care, laser & skincare sessions, and vision examinations',
        viewAll: isAr ? 'عرض كافة العروض' : 'View All Offers',
        originalPrice: isAr ? 'السعر قبل الخصم:' : 'Original Price:',
        discountPrice: isAr ? 'السعر النهائي:' : 'Special Price:',
        bookOffer: isAr ? 'احجز العرض الآن' : 'Claim Offer',
      },

      promo: {
        badge: isAr ? 'رسالة إلى كل طبيب وصاحب مركز طبي' : 'For Doctors & Clinic Managers',
        title1: isAr ? 'ودّع عمولات الحجز الباهظة..' : 'Say Goodbye to Heavy Booking Commissions..',
        title2: isAr ? 'امتلك سيستم عيادتك المستقل بالكامل' : 'Own Your Independent Clinic Operating System',
        subtitle: isAr
          ? 'لماذا تدفع 20% إلى 30% من قيمة كل كشف لمنصات الحجز التقليدية بينما يمكنك امتلاك نظامك السحابي الخاص المتكامل باشتراك شهري ثابت وزهيد؟'
          : 'Why pay 20% to 30% of every patient fee to aggregator directories when you can own your complete cloud clinical system for a low flat monthly fee?',
        patientBannerTitle: isAr ? 'احجز استشارتك أونلاين' : 'Book Telehealth Online',
        patientBannerSub: isAr ? 'استشارات طبية فورية وآمنة' : 'Instant and secure consultations',
        clinicBannerTitle: isAr ? 'حلول سحابية متكاملة لعيادتك' : 'Comprehensive Cloud Clinic Solutions',
        clinicBannerSub: isAr ? 'تحكم كامل بدون عمولات' : 'Full control with 0% commissions',
        ctaPatient: isAr ? 'احجز الآن' : 'Book Now',
        ctaClinic: isAr ? 'سجل عيادتك' : 'Register Clinic',
      },

      b2b: {
        badge: isAr ? 'رسالة إلى كل طبيب وصاحب مركز طبي' : 'For Doctors & Clinic Managers',
        title1: isAr ? 'ودّع عمولات الحجز الباهظة..' : 'Say Goodbye to Heavy Booking Commissions..',
        title2: isAr ? 'امتلك سيستم عيادتك المستقل بالكامل' : 'Own Your Independent Clinic Operating System',
        subtitle: isAr
          ? 'لماذا تدفع 20% إلى 30% من قيمة كل كشف لمنصات الحجز التقليدية بينما يمكنك امتلاك نظامك السحابي الخاص المتكامل باشتراك شهري ثابت وزهيد؟'
          : 'Why pay 20% to 30% of every patient fee to aggregator directories when you can own your complete cloud clinical system for a low flat monthly fee?',
        aggregatorsTitle: isAr ? 'منصات الحجز الوسيطة (Marketplace)' : 'Aggregator Platforms (Marketplace)',
        aggregatorsSub: isAr ? 'تدفع عمولة على كل مريض يدخل عيادتك' : 'You pay commission on every single booking',
        mediqueueTitle: isAr ? 'منظومة MediQueue المستقلة (Clinic OS)' : 'MediQueue Independent Clinic OS',
        mediqueueSub: isAr ? 'عيادتك.. هويتك.. بدون أي عمولات' : 'Your Clinic, Your Brand, Zero Commission',
        calcTitle: isAr ? 'حاسبة أرباحك وتوفيرك مع MediQueue 💡' : 'ROI & Commission Savings Calculator 💡',
        calcSub: isAr
          ? 'احسب كم جنيهاً ستوفره عيادتك شهرياً عند التوقف عن دفع عمولات الحجز الوسيطة:'
          : 'Calculate how much your clinic saves each month by eliminating middleman commissions:',
        doctorsCountLabel: isAr ? 'عدد الأطباء بالعيادة:' : 'Doctors in Clinic:',
        patientsPerDayLabel: isAr ? 'كشوفات الطبيب يومياً:' : 'Patients / Doctor / Day:',
        feePerPatientLabel: isAr ? 'متوسط سعر الكشف:' : 'Average Consultation Fee:',
        commissionLossLabel: isAr ? 'العمولة المهدرة شهرياً على المنصات الوسيطة:' : 'Estimated Commission Lost to Aggregators Monthly:',
        netSavingsLabel: isAr ? 'صافي أرباحك وتوفيرك مع MediQueue:' : 'Net Monthly Savings with MediQueue:',
        hoursSavedText: isAr
          ? `+ توفير ${this.hoursSavedPerMonth()} ساعة شهرياً في تنظيم الاستقبال`
          : `+ ${this.hoursSavedPerMonth()} hours saved monthly in admin overhead`,
        trialCta: isAr ? 'ابدأ تجربة عيادتك المجانية الآن لمدة 30 يوماً' : 'Start Your 30-Day Free Clinic Trial',
        trialDisclaimer: isAr ? 'لا يلزم إدخال بطاقة بنكية · تفعيل فوري في 5 دقائق' : 'No credit card required · Instant setup in 5 minutes',
      },

      pricing: {
        badge: isAr ? 'اشتراك شهري شفاف وعادل' : 'Transparent & Fair Pricing',
        title: isAr ? 'باقات اشتراك تناسب جميع العيادات والمراكز' : 'Plans Tailored for Every Clinic',
        subtitle: isAr
          ? 'لا توجد أي عمولات على الكشوفات إطلاقاً. ادفع اشتراكاً ثابتاً واحتفظ بكل أرباح عيادتك.'
          : 'Zero commission on patient bookings. Pay a predictable flat subscription and keep 100% of your earnings.',
      },

      faq: {
        badge: isAr ? 'إجابات واضحة' : 'Clear Answers',
        title: isAr ? 'الأسئلة الشائعة حول المنظومة' : 'Frequently Asked Questions',
        subtitle: isAr
          ? 'كل ما تحتاج معرفته عن حجز المواعيد وإدارة العيادات السحابية على MediQueue'
          : 'Everything you need to know about booking visits and cloud clinic operations',
      },

      finalCta: {
        title: isAr ? 'جاهز لنقل عيادتك إلى العصر الرقمي؟' : 'Ready to Elevate Your Clinic Today?',
        subtitle: isAr
          ? 'انضم اليوم لأكثر من 50 عيادة و140 طبيباً معتمداً يقدمون رعاية طبية أسرع وأرقى لآلاف المرضى.'
          : 'Join 50+ clinics and 140+ certified doctors delivering faster, premium healthcare to thousands.',
        doctorBtn: isAr ? 'سجّل عيادتك مجاناً لمدة 30 يوماً' : 'Register Your Clinic (30 Days Free)',
        patientBtn: isAr ? 'احجز موعد كشف طبي كـ مريض' : 'Book a Medical Visit as a Patient',
      },

      footer: {
        brandDesc: isAr
          ? 'منظومة ميديكيو السحابية الذكية لإدارة العيادات والمراكز الطبية وحجز المواعيد. نسعى لتطوير الرعاية الصحية في مصر والوطن العربي بأحدث الحلول التقنية.'
          : 'MediQueue Smart Cloud Healthcare OS for clinic management and patient bookings. Empowering modern healthcare across Egypt and the MENA region.',
        forPatients: isAr ? 'للمرضى' : 'For Patients',
        forClinics: isAr ? 'للأطباء والعيادات' : 'For Clinics',
        specialties: isAr ? 'تخصصات شائعة' : 'Top Specialties',
        rights: isAr
          ? '© 2026 جميع الحقوق محفوظة لمنظومة MediQueue EMR HealthTech.'
          : '© 2026 MediQueue EMR HealthTech. All rights reserved.',
        privacy: isAr ? 'سياسة الخصوصية' : 'Privacy Policy',
        terms: isAr ? 'شروط الاستخدام' : 'Terms of Service',
        hipaa: isAr ? 'حماية البيانات HIPAA' : 'HIPAA Compliance',
      }
    };
  });

  // Cities List (Bilingual)
  readonly cities = computed(() => {
    const isAr = this.lang() === 'ar';
    return [
      { id: 'all', name: isAr ? 'كل المحافظات والمدن' : 'All Governorates & Cities' },
      { id: 'cairo', name: isAr ? 'القاهرة الكبرى (الجديدة، المعادي، نصر)' : 'Greater Cairo (New Cairo, Maadi, Nasr City)' },
      { id: 'giza', name: isAr ? 'الجيزة (الشيخ زايد، 6 أكتوبر، الدقي)' : 'Giza (Sheikh Zayed, 6th October, Dokki)' },
      { id: 'alex', name: isAr ? 'الإسكندرية (سموحة، لوران، رشدي)' : 'Alexandria (Smouha, Louran, Roushdy)' },
      { id: 'mansoura', name: isAr ? 'المنصورة والدقهلية' : 'Mansoura & Dakahlia' },
      { id: 'tanta', name: isAr ? 'طنطا والغربية' : 'Tanta & Gharbia' },
      { id: 'assiut', name: isAr ? 'أسيوط وصعيد مصر' : 'Assiut & Upper Egypt' },
    ];
  });

  // Registered Clinics Showcase (Bilingual)
  readonly registeredClinics = computed<RegisteredClinic[]>(() => {
    const isAr = this.lang() === 'ar';
    return [
      {
        id: '1',
        name: isAr ? 'مجمع الأمل الطبي التخصصي' : 'Hope Specialized Medical Complex',
        code: 'hope-medical',
        logoText: isAr ? 'الأمل' : 'HOPE',
        specialties: isAr ? ['باطنة', 'قلب وأوعية', 'أطفال'] : ['Internal Med', 'Cardiology', 'Pediatrics'],
        city: isAr ? 'القاهرة' : 'Cairo',
        district: isAr ? 'التجمع الخامس - القاهرة الجديدة' : '5th Settlement - New Cairo',
        doctorsCount: 14,
        patientsCount: 4200,
        rating: 4.9,
        verified: true,
        avatarBg: 'from-emerald-500 to-teal-700'
      },
      {
        id: '2',
        name: isAr ? 'مركز النيل لجراحة وطب الأسنان' : 'Nile Dental & Implant Center',
        code: 'nile-dental',
        logoText: isAr ? 'النيل' : 'NILE',
        specialties: isAr ? ['زراعة أسنان', 'تقويم', 'تجميل'] : ['Implants', 'Orthodontics', 'Cosmetics'],
        city: isAr ? 'الجيزة' : 'Giza',
        district: isAr ? 'المهندسين - شارع جامعة الدول' : 'Mohandessin - Arab League St.',
        doctorsCount: 8,
        patientsCount: 5600,
        rating: 4.95,
        verified: true,
        avatarBg: 'from-cyan-500 to-blue-700'
      },
      {
        id: '3',
        name: isAr ? 'عيادات كير كلينك التخصصية' : 'Care Specialty Polyclinics',
        code: 'care-clinics',
        logoText: isAr ? 'كير' : 'CARE',
        specialties: isAr ? ['جلدية وتجميل', 'ليزر', 'عناية بالبشرة'] : ['Dermatology', 'Laser', 'Skincare'],
        city: isAr ? 'الجيزة' : 'Giza',
        district: isAr ? 'الشيخ زايد - بيفرلي هيلز' : 'Sheikh Zayed - Beverly Hills',
        doctorsCount: 6,
        patientsCount: 3900,
        rating: 4.88,
        verified: true,
        avatarBg: 'from-purple-500 to-indigo-700'
      },
      {
        id: '4',
        name: isAr ? 'مركز الشفاء التخصصي للعيون والليزك' : 'Al-Shifa Eye & Lasik Center',
        code: 'shifa-eye',
        logoText: isAr ? 'الشفاء' : 'SHIFA',
        specialties: isAr ? ['جراحة العيون', 'فيمتو ليزك', 'رمد'] : ['Eye Surgery', 'Femto-Lasik', 'Ophthalmology'],
        city: isAr ? 'القاهرة' : 'Cairo',
        district: isAr ? 'مدينة نصر - عباس العقاد' : 'Nasr City - Abbas El-Akkad',
        doctorsCount: 11,
        patientsCount: 6800,
        rating: 4.92,
        verified: true,
        avatarBg: 'from-sky-500 to-teal-700'
      },
      {
        id: '5',
        name: isAr ? 'عيادات الحياة لصحة المرأة والطفل' : 'Al-Hayah Maternity & Child Clinic',
        code: 'alhayah-center',
        logoText: isAr ? 'الحياة' : 'HAYAH',
        specialties: isAr ? ['نساء وتوليد', 'أطفال وحديثي ولادة', 'سونار 4D'] : ['OB/GYN', 'Pediatrics', '4D Sonar'],
        city: isAr ? 'الإسكندرية' : 'Alexandria',
        district: isAr ? 'سموحة - ميدان فيكتور عمانويل' : 'Smouha - Victor Emmanuel Sq.',
        doctorsCount: 9,
        patientsCount: 4500,
        rating: 4.89,
        verified: true,
        avatarBg: 'from-rose-500 to-pink-700'
      },
      {
        id: '6',
        name: isAr ? 'مركز طيبة لجراحة العظام والعمود الفقري' : 'Tiba Orthopedic & Spine Center',
        code: 'tiba-ortho',
        logoText: isAr ? 'طيبة' : 'TIBA',
        specialties: isAr ? ['عظام ومفاصل', 'إصابات ملاعب', 'علاج طبيعي'] : ['Orthopedics', 'Sports Injuries', 'Physiotherapy'],
        city: isAr ? 'القاهرة' : 'Cairo',
        district: isAr ? 'المعادي - شارع النصر' : 'Maadi - El-Nasr St.',
        doctorsCount: 7,
        patientsCount: 3100,
        rating: 4.86,
        verified: true,
        avatarBg: 'from-amber-500 to-orange-700'
      }
    ];
  });

  // Specialties List (Bilingual)
  readonly specialties = computed<MedicalSpecialty[]>(() => {
    const isAr = this.lang() === 'ar';
    return [
      {
        id: 'dental',
        name: isAr ? 'طب وجراحة الأسنان' : 'Dentistry & Implants',
        icon: 'sparkles',
        clinicsCount: 165,
        popularDoctors: isAr ? 'زراعة، تقويم، هوليوود سمايل' : 'Implants, Ortho, Hollywood Smile',
        color: '#2DD4BF',
        bgLight: 'rgba(45, 212, 191, 0.12)'
      },
      {
        id: 'derma',
        name: isAr ? 'الجلدية والتجميل والليزر' : 'Dermatology & Laser',
        icon: 'smile',
        clinicsCount: 210,
        popularDoctors: isAr ? 'فيلر، بوتوكس، علاج حب الشباب' : 'Fillers, Botox, Acne Care',
        color: '#EC4899',
        bgLight: 'rgba(236, 72, 153, 0.12)'
      },
      {
        id: 'pediatrics',
        name: isAr ? 'أطفال وحديثي الولادة' : 'Pediatrics & Newborn',
        icon: 'heart-handshake',
        clinicsCount: 130,
        popularDoctors: isAr ? 'متابعة نمو، تطعيمات، حساسية' : 'Growth, Vaccines, Allergy',
        color: '#F59E0B',
        bgLight: 'rgba(245, 158, 11, 0.12)'
      },
      {
        id: 'eyes',
        name: isAr ? 'عيون ورمد وفيمتو ليزك' : 'Ophthalmology & Lasik',
        icon: 'eye',
        clinicsCount: 95,
        popularDoctors: isAr ? 'تصحيح إبصار، مياه بيضاء' : 'Vision Correction, Cataract',
        color: '#38BDF8',
        bgLight: 'rgba(56, 189, 248, 0.12)'
      },
      {
        id: 'ortho',
        name: isAr ? 'عظام ومفاصل وعمود فقري' : 'Orthopedics & Spine',
        icon: 'activity',
        clinicsCount: 145,
        popularDoctors: isAr ? 'مناظير مفاصل، خشونة الركبة' : 'Arthroscopy, Joint Care',
        color: '#818CF8',
        bgLight: 'rgba(129, 140, 248, 0.12)'
      },
      {
        id: 'internal',
        name: isAr ? 'باطنة وجهاز هضمي وكبد' : 'Internal Med & Hepato',
        icon: 'stethoscope',
        clinicsCount: 180,
        popularDoctors: isAr ? 'قولون عصبي، سكر، ضغط' : 'IBS, Diabetes, Hypertension',
        color: '#10B981',
        bgLight: 'rgba(16, 185, 129, 0.12)'
      },
      {
        id: 'gynecology',
        name: isAr ? 'نساء وتوليد وعقم' : 'Obstetrics & Gynecology',
        icon: 'shield-plus',
        clinicsCount: 155,
        popularDoctors: isAr ? 'متابعة حمل، حقن مجهري' : 'Pregnancy Care, IVF',
        color: '#F43F5E',
        bgLight: 'rgba(244, 63, 94, 0.12)'
      },
      {
        id: 'cardiology',
        name: isAr ? 'قلب وأوعية دموية وقسطرة' : 'Cardiology & Cath',
        icon: 'heart-pulse',
        clinicsCount: 88,
        popularDoctors: isAr ? 'رسم قلب، إيكو، فحص شرايين' : 'ECG, Echo, Arteries',
        color: '#EF4444',
        bgLight: 'rgba(239, 68, 68, 0.12)'
      }
    ];
  });

  // Featured Doctors List (Bilingual)
  readonly featuredDoctors = computed<FeaturedDoctor[]>(() => {
    const isAr = this.lang() === 'ar';
    return [
      {
        id: 'doc-1',
        name: isAr ? 'د. أحمد محمود الجيار' : 'Dr. Ahmed El-Gazzar',
        title: isAr
          ? 'استشاري جراحة العظام والمفاصل والعمود الفقري'
          : 'Consultant Orthopedic & Spine Surgeon',
        specialty: isAr ? 'عظام ومفاصل' : 'Orthopedics',
        clinicName: isAr ? 'مجمع الأمل الطبي' : 'Hope Medical Complex',
        city: isAr ? 'القاهرة' : 'Cairo',
        district: isAr ? 'التجمع الخامس' : 'New Cairo',
        rating: 4.9,
        reviewsCount: 312,
        consultationFee: 350,
        discountFee: 280,
        nextSlot: isAr ? 'متاح اليوم الساعة 6:30 م' : 'Available Today at 6:30 PM',
        image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80',
        badges: isAr
          ? ['استشاري معتمد', 'حجز فوري مؤكد', 'خصم 20%']
          : ['Certified Consultant', 'Instant Booking', '20% OFF']
      },
      {
        id: 'doc-2',
        name: isAr ? 'د. سارة عثمان الباز' : 'Dr. Sara El-Baz',
        title: isAr
          ? 'أخصائية الأمراض الجلدية والتجميل والعلاج بالليزر'
          : 'Specialist Dermatologist, Aesthetics & Laser',
        specialty: isAr ? 'جلدية وتجميل' : 'Dermatology',
        clinicName: isAr ? 'عيادات كير كلينك' : 'Care Specialty Clinic',
        city: isAr ? 'الجيزة' : 'Giza',
        district: isAr ? 'الشيخ زايد' : 'Sheikh Zayed',
        rating: 5.0,
        reviewsCount: 428,
        consultationFee: 300,
        nextSlot: isAr ? 'متاح اليوم الساعة 5:00 م' : 'Available Today at 5:00 PM',
        image: 'https://images.unsplash.com/photo-1594824813511-1b9c9d519e48?w=400&auto=format&fit=crop&q=80',
        badges: isAr
          ? ['الأعلى تقييماً ★★★★★', 'خبرة 12 عاماً']
          : ['Top Rated ★★★★★', '12 Yrs Experience']
      },
      {
        id: 'doc-3',
        name: isAr ? 'د. كريم عبد الرحمن شريف' : 'Dr. Karim Sherif',
        title: isAr
          ? 'استشاري زراعة وتجميل الأسنان وجراحة الفم'
          : 'Consultant Dental Implants & Cosmetic Dentistry',
        specialty: isAr ? 'طب الأسنان' : 'Dentistry',
        clinicName: isAr ? 'مركز النيل للأسنان' : 'Nile Dental Center',
        city: isAr ? 'الجيزة' : 'Giza',
        district: isAr ? 'المهندسين' : 'Mohandessin',
        rating: 4.88,
        reviewsCount: 265,
        consultationFee: 250,
        discountFee: 200,
        nextSlot: isAr ? 'متاح غداً الساعة 4:00 م' : 'Available Tomorrow at 4:00 PM',
        image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&auto=format&fit=crop&q=80',
        badges: isAr
          ? ['زمالة الكلية الملكية', 'عروض تنظيف مجانية']
          : ['Royal College Fellow', 'Free Scaling Offer']
      },
      {
        id: 'doc-4',
        name: isAr ? 'د. ميادة يوسف النجار' : 'Dr. Mayada El-Naggar',
        title: isAr
          ? 'استشاري طب الأطفال وحديثي الولادة ورعاية الخدج'
          : 'Consultant Pediatrician & Neonatal Care',
        specialty: isAr ? 'أطفال وحديثي ولادة' : 'Pediatrics',
        clinicName: isAr ? 'عيادات الحياة' : 'Al-Hayah Clinics',
        city: isAr ? 'الإسكندرية' : 'Alexandria',
        district: isAr ? 'سموحة' : 'Smouha',
        rating: 4.94,
        reviewsCount: 380,
        consultationFee: 280,
        nextSlot: isAr ? 'متاح اليوم الساعة 7:00 م' : 'Available Today at 7:00 PM',
        image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&auto=format&fit=crop&q=80',
        badges: isAr
          ? ['دكتوراه طب الأطفال', 'متابعة مجانية']
          : ['PhD Pediatrics', 'Free Follow-up']
      }
    ];
  });

  // Medical Offers List (Bilingual)
  readonly medicalOffers = computed<MedicalOffer[]>(() => {
    const isAr = this.lang() === 'ar';
    return [
      {
        id: 'offer-1',
        title: isAr
          ? 'كشف أسنان شامل + تنظيف جير وتلميع بالموجات فوق الصوتية'
          : 'Full Dental Exam + Ultrasonic Scaling & Polishing',
        clinic: isAr ? 'مركز النيل للأسنان' : 'Nile Dental Center',
        doctor: isAr ? 'د. كريم شريف' : 'Dr. Karim Sherif',
        city: isAr ? 'المهندسين - الجيزة' : 'Mohandessin, Giza',
        originalPrice: 450,
        discountPrice: 249,
        discountPercent: 45,
        image: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=500&auto=format&fit=crop&q=80',
        badge: isAr ? 'العرض الأكثر طلباً 🔥' : 'Best Seller 🔥'
      },
      {
        id: 'offer-2',
        title: isAr
          ? 'جلسة تنظيف عميق للبشرة هايدرافيشل أمريكي + ماسك نضارة'
          : 'Deep Cleansing American HydraFacial + Glow Mask',
        clinic: isAr ? 'عيادات كير التخصصية' : 'Care Clinics',
        doctor: isAr ? 'د. سارة الباز' : 'Dr. Sara El-Baz',
        city: isAr ? 'الشيخ زايد - الجيزة' : 'Sheikh Zayed, Giza',
        originalPrice: 800,
        discountPrice: 490,
        discountPercent: 38,
        image: 'https://images.unsplash.com/photo-1512290900672-1f0620210e75?w=500&auto=format&fit=crop&q=80',
        badge: isAr ? 'خصم خاص للسيدات ✨' : 'Special Glow Discount ✨'
      },
      {
        id: 'offer-3',
        title: isAr
          ? 'فحص قاع العين ومقياس نظر ديجيتال بالكمبيوتر + كشف استشاري'
          : 'Fundus Examination + Computerized Vision Test + Consultant Visit',
        clinic: isAr ? 'مركز الشفاء للعيون' : 'Al-Shifa Eye Center',
        doctor: isAr ? 'د. سامح فريد' : 'Dr. Sameh Farid',
        city: isAr ? 'مدينة نصر - القاهرة' : 'Nasr City, Cairo',
        originalPrice: 500,
        discountPrice: 270,
        discountPercent: 46,
        image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=500&auto=format&fit=crop&q=80',
        badge: isAr ? 'لفترة محدودة ⏳' : 'Limited Time ⏳'
      }
    ];
  });

  // FAQ Items (Bilingual)
  readonly faqItems = computed(() => {
    const isAr = this.lang() === 'ar';
    if (isAr) {
      return [
        {
          q: 'ما هو الفارق الجوهري بين منصة MediQueue ومنصات الحجز مثل فيزيتا؟',
          a: 'فيزيتا هي منصة وسيطة (Marketplace) تأخذ عمولات باهظة (تصل إلى 20-30%) على كل مريض يحجز في عيادتك، وتضعك في منافسة سعرية مع باقي الأطباء على نفس الصفحة. أما MediQueue فهو نظامك السحابي الخاص المستقل (SaaS): عيادتك تحصل على سيستم EMR متكامل، وشاشة انتظار ذكية للمرضى، ورابط حجز مباشر خاص بك ترسله لمرضاك دون دفع مليم واحد عمولة على أي كشف، وباشتراك شهري ثابت وزهيد!'
        },
        {
          q: 'هل يمكن للعيادة التي حصلت على Tenant الدخول مباشرة إلى بوابتها؟',
          a: 'نعم بكل تأكيد! يحصل كل طبيب أو مركز طبي على كود عيادة فريد (Tenant ID)، ويمكن لطاقم العيادة والأطباء الدخول مباشرة عبر قسم "بوابة العيادات المسجلة" في الصفحة الرئيسية، أو عبر الرابط المخصص للعيادة (مثل: mediqueue.com/c/hope-clinic).'
        },
        {
          q: 'كم يستغرق إعداد وتفعيل حساب العيادة على MediQueue؟',
          a: 'أقل من 5 دقائق فقط. بمجرد التسجيل، يقوم المعالج الذكي بمساعدتك في إضافة تخصصك، مواعيد عمل العيادة، أطباء المركز، وأسعار الكشوفات لتكون جاهزاً فوراً لاستقبال المرضى وحجز المواعيد إلكترونياً.'
        },
        {
          q: 'هل بيانات المرضى والملفات الطبية EMR آمنة ومحمية قانونياً؟',
          a: 'بياناتك ومرضاك ملك لك وحدك 100%. نظام MediQueue مشفر بتشفير بنكي عالي المستوى مع عزل كامل لقواعد البيانات لكل عيادة (Multi-Tenant Isolation) ونسخ احتياطي يومي تلقائي، ومطابق للمعايير الطبية الدولية لحماية الخصوصية (HIPAA Architecture).'
        },
        {
          q: 'هل يدفع المريض أي رسوم إضافية عند حجز موعد عبر المنصة؟',
          a: 'لا، حجز المواعيد للمرضى مجاني تماماً 100% ولا توجد أي رسوم خفية أو تكاليف إضافية على سعر كشف الطبيب المعلن.'
        },
        {
          q: 'هل يعمل النظام على الموبايل والتابلت داخل العيادة؟',
          a: 'نعم، المنصة متوافقة بالكامل مع كافة الشاشات وأجهزة الآيباد والتابلت والهواتف الذكية. يستطيع موظف الاستقبال تنظيم الحجوزات من شاشة التابلت، والطبيب يكتب الروشتة ويكشف من اللابتوب أو الموبايل بسهولة فائقة.'
        }
      ];
    } else {
      return [
        {
          q: 'What is the key difference between MediQueue and directory platforms like Vezeeta?',
          a: 'Aggregator directories take heavy commissions (20% to 30%) on every booking and pitch competitor doctors directly to your patients. MediQueue is your private, independent Clinic OS (SaaS): you get your own branding, a complete SOAP EMR, a real-time patient queue, and a direct booking link with 0% commission on any visit.'
        },
        {
          q: 'Can clinics with an active Tenant access their workspace directly?',
          a: 'Yes, absolutely! Each subscribed clinic receives a unique Tenant Code. Clinic staff and doctors can log in directly through the "Registered Clinics Portal" on the homepage or via their custom URL.'
        },
        {
          q: 'How long does it take to activate a clinic on MediQueue?',
          a: 'Less than 5 minutes. Our guided setup helps you configure your specialties, operating hours, doctors, and fees so you can start taking online appointments right away.'
        },
        {
          q: 'Is patient data secure and HIPAA-ready?',
          a: '100%. Your clinical records and patient data are strictly isolated per tenant with bank-grade encryption, role-based controls, hourly cloud backups, and complete audit logging.'
        },
        {
          q: 'Do patients pay any booking fees?',
          a: 'Never. Online appointment booking is 100% free for patients with zero hidden fees.'
        },
        {
          q: 'Does it work smoothly on tablets and mobile devices in the clinic?',
          a: 'Yes. Receptionists can manage the live queue on iPads or tablets, while physicians can review vitals and write electronic prescriptions from any smartphone or laptop.'
        }
      ];
    }
  });

  // Pricing Plans (Bilingual)
  readonly pricingPlans = computed(() => {
    const isAr = this.lang() === 'ar';
    if (isAr) {
      return [
        {
          name: 'عيادة فردية (Starter)',
          price: 'مجاناً',
          period: 'تجربة كاملة لمدة 30 يوماً',
          desc: 'مثالية للأطباء الجدد والعيادات الفردية لاختبار قوة النظام بدون أي التزام.',
          featured: false,
          cta: 'ابدأ تجربتك المجانية',
          ctaRoute: '/register-clinic',
          features: [
            'طبيب واحد + موظف استقبال',
            'حجز مواعيد أونلاين مجاني للمرضى',
            'الملف الطبي الإلكتروني EMR وكتابة الروشتات',
            'إصدار فواتير وسندات القبض',
            'رابط حجز مباشر خاص بالعيادة',
            'دعم فني عبر البريد والواتساب',
          ]
        },
        {
          name: 'العيادة الاحترافية (Clinic Pro)',
          price: '299 ج.م',
          period: '/ شهرياً فقط (بدون عمولات)',
          desc: 'الحل الشامل الأكثر طلباً للعيادات والمراكز التي تبحث عن أقصى تنظيم وأرباح.',
          featured: true,
          cta: 'اشترك الآن وفعل عيادتك',
          ctaRoute: '/register-clinic',
          features: [
            'عدد غير محدود من الأطباء والاستقبال',
            'شاشة انتظار حية للمرضى (SignalR Live Queue)',
            'ملف طبي متقدم (SOAP Notes + علامات حيوية وتحاليل)',
            'نظام محاسبي وفواتير وتقارير الإيرادات اليومية',
            'تصدير التقارير الطبية والمالية بنقرة زر (PDF/Excel)',
            'صفحة عيادة مستقلة مع شعار العيادة وبياناتها',
            'دعم فني متميز متاح 24/7 عبر الهاتف والواتساب',
            'نسخ احتياطي سحابي تلقائي كل ساعة'
          ]
        },
        {
          name: 'مجمعات ومستشفيات (Enterprise)',
          price: 'مخصص',
          period: 'حسب حجم المركز والفروع',
          desc: 'للمجمعات الطبية متعددة الفروع والمستشفيات التي تحتاج تخصيصاً وربطاً خاصاً.',
          featured: false,
          cta: 'تواصل مع فريق المبيعات',
          ctaRoute: '/register-clinic',
          features: [
            'كل مميزات الباقة الاحترافية',
            'إدارة فروع متعددة من لوحة تحكم مركزية واحدة',
            'دومين خاص بالمركز وعلامة تجارية مخصصة بالكامل',
            'ربط برمجي مع المعامل ومراكز الأشعة الخارجية (API)',
            'تدريب حضوري لطاقم التمريض والاستقبال والإدارة',
            'اتفاقية مستوى خدمة SLA بنسبة تشغيل 99.9%'
          ]
        }
      ];
    } else {
      return [
        {
          name: 'Solo Doctor (Starter)',
          price: 'Free',
          period: '30-day full access',
          desc: 'Ideal for solo practitioners evaluating MediQueue without commitments.',
          featured: false,
          cta: 'Start Free Trial',
          ctaRoute: '/register-clinic',
          features: [
            '1 doctor + 1 receptionist',
            'Free online patient booking',
            'Electronic Medical Records (SOAP notes)',
            'Invoicing & billing slips',
            'Direct booking link for your clinic',
            'Email & WhatsApp support',
          ]
        },
        {
          name: 'Clinic Pro',
          price: 'EGP 299',
          period: '/ month flat (0% commission)',
          desc: 'The complete OS chosen by leading multi-doctor practices and clinics.',
          featured: true,
          cta: 'Activate Clinic Pro',
          ctaRoute: '/register-clinic',
          features: [
            'Unlimited doctors & staff',
            'Real-time live queue screen (SignalR)',
            'Advanced clinical notes & lab results',
            'Financial analytics & revenue exports (PDF/Excel)',
            'Custom branded clinic booking page',
            'Role-based permissions & audit trails',
            '24/7 priority phone & WhatsApp support',
            'Hourly automated cloud backups'
          ]
        },
        {
          name: 'Enterprise Hospital',
          price: 'Custom',
          period: 'per network / branches',
          desc: 'For multi-branch medical centers requiring dedicated deployment and APIs.',
          featured: false,
          cta: 'Contact Enterprise Sales',
          ctaRoute: '/register-clinic',
          features: [
            'All Clinic Pro features',
            'Multi-branch central dashboard',
            'Custom domain & full white-labeling',
            'EHR & Lab API integrations',
            'On-site staff & nurse training',
            '99.9% uptime SLA guarantee'
          ]
        }
      ];
    }
  });

  onSearchSubmit(event?: Event) {
    if (event) event.preventDefault();
    this.router.navigate(['/book'], {
      queryParams: {
        mode: this.searchMode(),
        specialty: this.searchSpecialty() !== 'all' ? this.searchSpecialty() : null,
        city: this.searchCity() !== 'all' ? this.searchCity() : null,
        query: this.searchQuery().trim() || null
      }
    });
  }

  goToTenantDirect() {
    const code = this.tenantDirectCode().trim().toLowerCase();
    if (!code) {
      this.tenantDirectError.set(true);
      return;
    }
    this.tenantDirectError.set(false);
    this.router.navigate(['/auth/login'], { queryParams: { tenant: code } });
  }

  @HostListener('window:scroll')
  onScroll() { this.scrolled.set(window.scrollY > 60); }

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

    this.tickerInterval = setInterval(() => {
      if (Math.random() > 0.6)
        this.patientCount.update(n => n + Math.floor(Math.random() * 2));
    }, 3000);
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

  ngOnDestroy() { clearInterval(this.tickerInterval); }
}
