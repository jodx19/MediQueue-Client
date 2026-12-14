// Landing copy + data — single source of truth (Stage 1 / S1).
// Content was moved VERBATIM from landing.component.ts; no Arabic characters were added,
// removed, reworded or re-ordered. Do not translate here.

export type Lang = 'ar' | 'en';

export interface MedicalSpecialty {
  id: string;
  name: string;
  icon: string;
  popularDoctors: string;
}

// TODO(Safi): real clinics

export function getLandingCopy(lang: Lang) {
    const isAr = lang === 'ar';
    return {
      isAr,
      dir: isAr ? 'rtl' : 'ltr',
      switchLangText: isAr ? 'English' : 'العربية',

      nav: {
        bookDoctor: isAr ? 'احجز موعداً' : 'Book a Visit',
        specialties: isAr ? 'التخصصات' : 'Specialties',
        howItWorks: isAr ? 'كيف يعمل النظام' : 'How It Works',
        forClinics: isAr ? 'للأطباء والعيادات' : 'For Clinics',
        pricing: isAr ? 'الباقات' : 'Plans',
        faq: isAr ? 'الأسئلة الشائعة' : 'FAQ',
        bookVisit: isAr ? 'حجز موعد' : 'Book Visit',
        clinicLogin: isAr ? 'دخول العيادات' : 'Clinic Login',
        registerClinic: isAr ? 'سجّل عيادتك' : 'Register Clinic',
      },

      hero: {
        badge: isAr
          ? 'منظومة إدارة العيادات وحجز المواعيد'
          : 'Clinic Management & Appointment Platform',
        title1: isAr ? 'رعايتك الصحية أسرع وأسهل..' : 'Your Healthcare, Faster & Easier..',
        title2Prefix: isAr ? 'احجز أفضل دكتور في' : 'Book Top Rated Doctors in',
        title2Highlight: isAr ? 'ثوانٍ' : 'Seconds',
        subtitle: isAr
          ? 'ابحث واحجز موعدك الطبي إلكترونياً بسهولة، أو أدر عيادتك عبر نظام سحابي متكامل يجمع الحجز والملف الطبي والطابور والفوترة.'
          : 'Book your medical appointment online with ease, or run your clinic with an integrated cloud system for scheduling, EMR, queue, and billing.',
        specialtyLabel: isAr ? 'التخصص الطبي' : 'Medical Specialty',
        specialtyAll: isAr ? 'كل التخصصات الطبية' : 'All Medical Specialties',
        cityLabel: isAr ? 'المحافظة أو المدينة' : 'City / Governorate',
        searchLabel: isAr ? 'اسم الطبيب أو العيادة' : 'Doctor or Clinic Name',
        searchPlaceholder: isAr ? 'ابحث باسم الطبيب أو العيادة...' : 'Search by doctor or clinic...',
        searchBtn: isAr ? 'احجز الآن' : 'Book Now',
        trialCta: isAr ? 'للعيادات: تجربة مجانية لمدة 14 يوماً' : 'For clinics: 14-day free trial',

        trust1Title: isAr ? 'حجز مجاني للمريض' : 'Free Patient Booking',
        trust1Sub: isAr ? 'حجز مباشر للعيادة' : 'Direct clinic booking',
        trust2Title: isAr ? 'صلاحيات وأدوار' : 'Roles & Permissions',
        trust2Sub: isAr ? 'تحكم بالوصول حسب الدور' : 'Role-based access control',
        trust3Title: isAr ? 'طابور لحظي' : 'Real-Time Queue',
        trust3Sub: isAr ? 'تحديثات فورية بالعيادة' : 'Real-time clinic queue updates',
        trust4Title: isAr ? 'ملف طبي ICD-10' : 'ICD-10 Clinical EMR',
        trust4Sub: isAr ? 'فحص تفاعلات الأدوية' : 'Drug-interaction decision support',
      },

      demo: {
        badge: isAr ? 'إمكانيات المنظومة عملياً' : 'Platform Walkthrough',
        title: isAr ? 'كيف ينظم MediQueue رحلة المريض والعيادة' : 'How MediQueue Organizes Clinic Care',
        subtitle: isAr
          ? 'منظومة متكاملة تربط حجز المريض، وطابور الانتظار اللحظي، والملف الطبي والفوترة'
          : 'An integrated platform connecting patient booking, real-time queue updates, EMR, and EGP billing',
        tabPatient: isAr ? '1. تجربة المريض للحجز' : '1. Patient Booking Experience',
        tabQueue: isAr ? '2. شاشة طابور العيادة اللحظية' : '2. Real-Time Clinic Queue',
        tabEmr: isAr ? '3. ملف الطبيب والروشتة EMR' : '3. Doctor EMR & Prescriptions',
      },

      specialties: {
        badge: isAr ? 'تصفح حسب القسم' : 'Browse by Department',
        title: isAr ? 'التخصصات الطبية الأكثر طلباً وحجزاً' : 'Medical Specialties Available',
        subtitle: isAr
          ? 'اختر التخصص الطبي المناسب للانتقال مباشرة إلى صفحة حجز المواعيد'
          : 'Select a medical specialty to proceed directly to appointment booking',
        bookNow: isAr ? 'احجز الآن' : 'Book Now',
      },

      b2b: {
        badge: isAr ? 'للأطباء وأصحاب العيادات' : 'For Doctors & Clinic Managers',
        title1: isAr ? 'أدر عيادتك باحترافية..' : 'Run Your Clinic Professionally..',
        title2: isAr ? 'امتلك نظام عيادتك المستقل بالكامل' : 'Own Your Independent Clinic Operating System',
        subtitle: isAr
          ? 'منظومة واحدة تجمع تسجيل العيادة، الحجز الإلكتروني، الملف الطبي، متابعة الطابور اللحظية، والفوترة بالجنيه المصري مع عزل بيانات كل عيادة.'
          : 'One unified platform for clinic registration, online booking, EMR, real-time queue updates, and EGP billing with per-clinic tenant isolation.',
        trialCta: isAr ? 'سجّل عيادتك الآن' : 'Register Your Clinic',
        trialDisclaimer: isAr ? 'تسجيل العيادة متاح مباشرة عبر المنصة' : 'Direct online clinic onboarding',
      },

      pricing: {
        badge: isAr ? 'باقات واضحة للعيادات' : 'Clinic Plans',
        title: isAr ? 'باقات تناسب احتياجات عيادتك' : 'Plans Tailored for Your Clinic',
        subtitle: isAr
          ? 'اختر الباقة المناسبة لحجم عيادتك وفريق العمل الطبي.'
          : 'Choose the plan that fits your clinic size and medical team.',
      },

      faq: {
        badge: isAr ? 'إجابات واضحة' : 'Clear Answers',
        title: isAr ? 'الأسئلة الشائعة حول المنظومة' : 'Frequently Asked Questions',
        subtitle: isAr
          ? 'كل ما تحتاج معرفته عن حجز المواعيد وإدارة العيادات السحابية على MediQueue'
          : 'Everything you need to know about booking visits and cloud clinic operations',
      },

      footer: {
        brandDesc: isAr
          ? 'منظومة ميديكيو لإدارة العيادات والمراكز الطبية وحجز المواعيد، الملف الطبي الإلكتروني، الطابور اللحظي، والفوترة بالجنيه المصري.'
          : 'MediQueue clinic management platform for appointment booking, electronic medical records, real-time queue updates, and EGP billing.',
        forPatients: isAr ? 'للمرضى' : 'For Patients',
        forClinics: isAr ? 'للأطباء والعيادات' : 'For Clinics',
        specialties: isAr ? 'تخصصات شائعة' : 'Top Specialties',
        rights: isAr
          ? '© 2026 جميع الحقوق محفوظة لمنظومة MediQueue.'
          : '© 2026 MediQueue. All rights reserved.',
      }
    };
  }

export type LandingCopy = ReturnType<typeof getLandingCopy>;

export function getCities(lang: Lang) {
    const isAr = lang === 'ar';
    return [
      { id: 'all', name: isAr ? 'كل المحافظات والمدن' : 'All Governorates & Cities' },
      { id: 'cairo', name: isAr ? 'القاهرة الكبرى (الجديدة، المعادي، نصر)' : 'Greater Cairo (New Cairo, Maadi, Nasr City)' },
      { id: 'giza', name: isAr ? 'الجيزة (الشيخ زايد، 6 أكتوبر، الدقي)' : 'Giza (Sheikh Zayed, 6th October, Dokki)' },
      { id: 'alex', name: isAr ? 'الإسكندرية (سموحة، لوران، رشدي)' : 'Alexandria (Smouha, Louran, Roushdy)' },
      { id: 'mansoura', name: isAr ? 'المنصورة والدقهلية' : 'Mansoura & Dakahlia' },
      { id: 'tanta', name: isAr ? 'طنطا والغربية' : 'Tanta & Gharbia' },
      { id: 'assiut', name: isAr ? 'أسيوط وصعيد مصر' : 'Assiut & Upper Egypt' },
    ];
  }

export function getSpecialties(lang: Lang): MedicalSpecialty[] {
    const isAr = lang === 'ar';
    return [
      {
        id: 'dental',
        name: isAr ? 'طب وجراحة الأسنان' : 'Dentistry & Implants',
        icon: 'sparkles',
        popularDoctors: isAr ? 'زراعة، تقويم، هوليوود سمايل' : 'Implants, Ortho, Hollywood Smile',
      },
      {
        id: 'derma',
        name: isAr ? 'الجلدية والتجميل والليزر' : 'Dermatology & Laser',
        icon: 'smile',
        popularDoctors: isAr ? 'فيلر، بوتوكس، علاج حب الشباب' : 'Fillers, Botox, Acne Care',
      },
      {
        id: 'pediatrics',
        name: isAr ? 'أطفال وحديثي الولادة' : 'Pediatrics & Newborn',
        icon: 'heart-handshake',
        popularDoctors: isAr ? 'متابعة نمو، تطعيمات، حساسية' : 'Growth, Vaccines, Allergy',
      },
      {
        id: 'eyes',
        name: isAr ? 'عيون ورمد وفيمتو ليزك' : 'Ophthalmology & Lasik',
        icon: 'eye',
        popularDoctors: isAr ? 'تصحيح إبصار، مياه بيضاء' : 'Vision Correction, Cataract',
      },
      {
        id: 'ortho',
        name: isAr ? 'عظام ومفاصل وعمود فقري' : 'Orthopedics & Spine',
        icon: 'activity',
        popularDoctors: isAr ? 'مناظير مفاصل، خشونة الركبة' : 'Arthroscopy, Joint Care',
      },
      {
        id: 'internal',
        name: isAr ? 'باطنة وجهاز هضمي وكبد' : 'Internal Med & Hepato',
        icon: 'stethoscope',
        popularDoctors: isAr ? 'قولون عصبي، سكر، ضغط' : 'IBS, Diabetes, Hypertension',
      },
      {
        id: 'gynecology',
        name: isAr ? 'نساء وتوليد وعقم' : 'Obstetrics & Gynecology',
        icon: 'shield-plus',
        popularDoctors: isAr ? 'متابعة حمل، حقن مجهري' : 'Pregnancy Care, IVF',
      },
      {
        id: 'cardiology',
        name: isAr ? 'قلب وأوعية دموية وقسطرة' : 'Cardiology & Cath',
        icon: 'heart-pulse',
        popularDoctors: isAr ? 'رسم قلب، إيكو، فحص شرايين' : 'ECG, Echo, Arteries',
      }
    ];
  }

export function getFaqItems(lang: Lang) {
    const isAr = lang === 'ar';
    if (isAr) {
      return [
        {
          id: 'faq-1',
          q: 'ما الذي يميز MediQueue عن منصات الحجز الوسيطة؟',
          a: 'MediQueue هو نظام مستقل لإدارة العيادة والحجز المباشر: تحصل عيادتك على تسجيل مستقل، ملف طبي إلكتروني مع رموز التشخيص ICD-10، متابعة لحظية لطابور الانتظار، فوترة بالجنيه المصري، وبوابة خاصة للمريض.'
        },
        {
          id: 'faq-2',
          q: 'كيف تسجّل العيادة وتدخل إلى لوحة العمل الخاصة بها؟',
          a: 'يمكن للعيادة التسجيل عبر صفحة تسجيل العيادات، وبعدها يدخل الأطباء وفريق الاستقبال والإدارة من صفحة دخول العيادات وفق صلاحيات وأدوار محددة لكل مستخدم.'
        },
        {
          id: 'faq-3',
          q: 'ما أبرز إمكانيات الملف الطبي الإلكتروني داخل النظام؟',
          a: 'يتيح النظام توثيق الزيارات الطبية وتسجيل رموز التشخيص ICD-10 مع كل تشخيص، مع فحص تفاعلات الأدوية المدعوم بالذكاء الاصطناعي كأداة مساعدة للقرار الطبي، وإصدار الفواتير بالجنيه المصري.'
        },
        {
          id: 'faq-4',
          q: 'كيف يحافظ النظام على خصوصية وعزل بيانات كل عيادة؟',
          a: 'يعتمد النظام على عزل كامل لكل عيادة من خلال تصفية البيانات على مستوى الطلبات وعزل التحديثات اللحظية لكل عيادة، مع نظام صلاحيات وأدوار وسجل مراجعة يوثّق عمليات التعديل مع الفاعل والدور.'
        },
        {
          id: 'faq-5',
          q: 'ما الذي توفره بوابة المريض في MediQueue؟',
          a: 'يمكن للمريض حجز المواعيد إلكترونياً ومتابعة مواعيده وسجلاته الطبية وفواتيره من خلال بوابة المريض.'
        },
        {
          id: 'faq-6',
          q: 'هل يعمل النظام على الموبايل والتابلت داخل العيادة؟',
          a: 'نعم، واجهات النظام متوافقة مع شاشات الكمبيوتر والتابلت والهواتف الذكية لتسهيل متابعة الطابور في الاستقبال وتسجيل الزيارات من أي جهاز.'
        }
      ];
    } else {
      return [
        {
          id: 'faq-1',
          q: 'How does MediQueue differ from aggregator directories?',
          a: 'MediQueue is a dedicated clinic management and direct booking platform providing clinic registration, an EMR with ICD-10 diagnosis coding, real-time queue updates, EGP billing, and a patient portal.'
        },
        {
          id: 'faq-2',
          q: 'How do clinics register and sign in to their workspace?',
          a: 'Clinics can onboard through the clinic registration page, and staff members sign in via the clinic login page with role-based permissions.'
        },
        {
          id: 'faq-3',
          q: 'What clinical documentation tools are included in the EMR?',
          a: 'Clinicians can record ICD-10 codes with each diagnosis, use AI-assisted drug-interaction checks for decision support, and manage patient billing in EGP.'
        },
        {
          id: 'faq-4',
          q: 'How is clinic data isolated and audited?',
          a: 'MediQueue enforces tenant isolation using request-level filtering and tenant-scoped real-time updates, combined with role-based permissions and an audit log of write actions recording the actor and role.'
        },
        {
          id: 'faq-5',
          q: 'What can patients access through the patient portal?',
          a: 'Patients can book appointments online and review their appointments, medical records, and EGP invoices inside the patient portal.'
        },
        {
          id: 'faq-6',
          q: 'Does MediQueue work on tablets and mobile browsers?',
          a: 'Yes. The interface adapts cleanly across desktop, tablet, and mobile viewports for both clinic staff and patients.'
        }
      ];
    }
  }

export function getPricingPlans(lang: Lang) {
    const isAr = lang === 'ar';
    if (isAr) {
      return [
        {
          id: 'basic',
          name: 'Basic',
          desc: 'للعيادات الفردية التي تبدأ تنظيم الحجوزات والملف الطبي الإلكتروني.',
          featured: false,
          cta: 'ابدأ التسجيل',
          ctaRoute: '/register-clinic',
          features: [
            'حجز مواعيد أونلاين للمرضى',
            'الملف الطبي الإلكتروني EMR وتسجيل رموز ICD-10',
            'إدارة الفواتير بالجنيه المصري',
            'رابط حجز وتسجيل مخصص للعيادة',
            'بوابة للمريض (المواعيد والسجلات والفواتير)',
          ]
        },
        {
          id: 'pro',
          name: 'Pro',
          desc: 'للعيادات والمراكز التي تحتاج متابعة لحظية للطابور وإدارة الصلاحيات.',
          featured: true,
          cta: 'سجّل عيادتك',
          ctaRoute: '/register-clinic',
          features: [
            'كل مزايا باقة Basic',
            'تحديثات لحظية لطابور العيادة',
            'فحص تفاعلات الأدوية المدعوم بالذكاء الاصطناعي (دعم قرار)',
            'صلاحيات وأدوار مخصصة لفريق العمل',
            'سجل مراجعة لعمليات التعديل مع الفاعل والدور',
          ]
        },
        {
          id: 'enterprise',
          name: 'Enterprise',
          desc: 'للمراكز الطبية التي تتطلب تهيئة مخصصة وعزل كامل لبيانات العيادة.',
          featured: false,
          cta: 'تسجيل مركز طبي',
          ctaRoute: '/register-clinic',
          features: [
            'كل مزايا باقة Pro',
            'عزل بيانات العيادة وتحديثاتها اللحظية',
            'تسجيل وإدارة الطاقم الطبي والأدوار',
            'بوابة مستقلة للمريض ومتابعة الفواتير بالجنيه المصري',
          ]
        }
      ];
    } else {
      return [
        {
          id: 'basic',
          name: 'Basic',
          desc: 'For individual clinics organizing online bookings and clinical records.',
          featured: false,
          cta: 'Register Clinic',
          ctaRoute: '/register-clinic',
          features: [
            'Online patient appointment booking',
            'Electronic medical records with ICD-10 diagnosis codes',
            'EGP billing and invoice management',
            'Dedicated clinic registration and booking flow',
            'Patient portal (appointments, records, invoices)',
          ]
        },
        {
          id: 'pro',
          name: 'Pro',
          desc: 'For practices needing real-time queue updates, role controls, and decision support.',
          featured: true,
          cta: 'Register Clinic',
          ctaRoute: '/register-clinic',
          features: [
            'Everything in Basic',
            'Real-time queue updates',
            'AI-assisted drug-interaction check (decision support)',
            'Role-based permissions for clinic staff',
            'Audit log of write actions with actor and role',
          ]
        },
        {
          id: 'enterprise',
          name: 'Enterprise',
          desc: 'For medical centers requiring custom onboarding and isolated clinic operations.',
          featured: false,
          cta: 'Register Center',
          ctaRoute: '/register-clinic',
          features: [
            'Everything in Pro',
            'Tenant isolation (request-level filtering & scoped real-time updates)',
            'Centralized clinic staff and role setup',
            'Patient portal for appointments, records, and EGP invoices',
          ]
        }
      ];
    }
  }
