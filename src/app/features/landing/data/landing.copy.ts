// Landing copy + data — Unified Design System v1.0 (Bilingual AR / EN)
// Represents MediQueue's actual production capabilities without fabricated prices or unbuilt modules.

export type Lang = 'ar' | 'en';

export interface MedicalSpecialty {
  id: string;
  name: string;
  icon: string;
  popularDoctors: string;
}

export interface CorePillar {
  id: string;
  title: string;
  desc: string;
  icon: string;
  route: string;
  routeLabel: string;
}

export interface WorkflowStep {
  id: string;
  step: string;
  badge: string;
  icon: string;
  title: string;
  desc: string;
  sampleTitle: string;
  sampleMeta: string;
  samplePill: string;
  route: string;
  routeLabel: string;
}

export function getLandingCopy(lang: Lang) {
  const isAr = lang === 'ar';
  return {
    isAr,
    dir: isAr ? 'rtl' : 'ltr',
    switchLangText: isAr ? 'English' : 'العربية',

    nav: {
      product: isAr ? 'المنتج' : 'Product',
      pillars: isAr ? 'إمكانيات المنظومة' : 'Capabilities',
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
        ? 'منظومة إدارة العيادات والملف الطبي الإلكتروني'
        : 'Unified Clinic Management & Clinical EMR Platform',
      title1: isAr ? 'نظام عيادات متكامل..' : 'Modern Clinic Care,',
      title2Prefix: isAr ? 'يدير' : 'Built for',
      title2Highlight: isAr ? 'طابورك، سجلك الطبي، وفواتيرك' : 'Queues, EMR & EGP Billing',
      subtitle: isAr
        ? 'حوّل عيادتك إلى منصة طبية رقمية متكاملة: حجز مباشر للمرضى، تحديثات SignalR لطابور الانتظار، سجل طبي من 9 أقسام بتشخيص ICD-10، وفوترة بالجنيه المصري.'
        : 'Connect direct patient booking, SignalR live queue triage, a 9-tab ICD-10 clinical EMR with drug safety checks, and EGP invoicing inside one isolated workspace.',
      primaryCta: isAr ? 'سجّل عيادتك الآن' : 'Register Your Clinic',
      secondaryCta: isAr ? 'شاهد النظام عملياً' : 'Explore Live Tour',
      patientLinkCta: isAr ? 'احجز موعداً كمريض ←' : 'Book as Patient →',
      trustStrip: isAr
        ? [
            'عزل كامل لبيانات كل عيادة',
            'تحديث لحظي عبر SignalR',
            'صلاحيات لـ 5 أدوار + سجل مراجعة',
          ]
        : [
            'Strict per-clinic tenant isolation',
            'Real-time SignalR queue updates',
            '5-role RBAC + full write audit log',
          ],
      specialtyLabel: isAr ? 'التخصص الطبي' : 'Medical Specialty',
      specialtyAll: isAr ? 'كل التخصصات الطبية' : 'All Medical Specialties',
      cityLabel: isAr ? 'مسار الحجز السريع' : 'Booking Path',
      searchLabel: isAr ? 'اسم الطبيب' : 'Doctor Name',
      searchPlaceholder: isAr ? 'ابحث باسم الطبيب...' : 'Search by doctor name...',
      searchBtn: isAr ? 'ابحث واحجز' : 'Find & Book',
      stat1Value: '9',
      stat1Label: isAr ? 'أقسام سريرية في ملف الزيارة EMR' : 'Clinical tabs per patient visit',
      stat2Value: '21',
      stat2Label: isAr ? 'تخصصاً طبياً متاحاً في الدليل والحجز' : 'Supported medical specialties',
      stat3Value: '5',
      stat3Label: isAr ? 'أدوار صلاحيات (مدير، طبيب، استقبال، مريض، منصة)' : 'Distinct RBAC roles across staff & patients',
      stat4Value: '0%',
      stat4Label: isAr ? 'عمولة حجز على رابط عيادتك المباشر' : 'Booking commission on clinic links',
    },

    pillars: {
      badge: isAr ? 'ركائز المنظومة' : 'Platform Pillars',
      title: isAr ? 'كل ما تحتاجه العيادة، في نظام واحد' : 'Everything Your Clinic Needs, Unified',
      subtitle: isAr
        ? 'كل بطاقة مرتبطة مباشرة بمسار فعلي داخل MediQueue لربط فريق العيادة والمرضى دون تشتيت.'
        : 'Every pillar maps directly to a live module in MediQueue linking clinical staff, billing, and patients.',
    },

    demo: {
      badge: isAr ? 'جولة تفاعلية حية' : 'Interactive Product Tour',
      title: isAr ? 'النظام كله في شاشة واحدة' : 'The Entire Clinic in One Workspace',
      subtitle: isAr
        ? 'تنقّل بين لوحة اليوم، وطابور المواعيد الحي، وملف الزيارة السريرية EMR، والفوترة وبوابة المريض.'
        : 'Switch seamlessly between the Today Dashboard, Live Queue, 9-Tab Clinical EMR, and EGP Invoicing + Patient Portal.',
      highlights: isAr
        ? [
            'طابور مواعيد لحظي بـ 6 حالات لونية واضحة (مجدول، في الانتظار، داخل العيادة، مكتمل، لم يحضر، ملغي).',
            'ملف زيارة من 9 تبويبات يثبّت شريط الحساسية الدوائية في الأعلى ويفحص تعارض الأدوية.',
            'بوابة مستقلة للمريض للاطلاع على مواعيده وسجلاته وفواتيره مع تصدير تقارير PDF وExcel وCSV.',
          ]
        : [
            'Real-time queue with 6 clear semantic status pills across reception and doctor workspaces.',
            '9-tab clinical encounter workspace pinning severe allergies at the top with drug-interaction checks.',
            'Dedicated Patient Portal for visits, prescriptions, and EGP invoices plus PDF, Excel, and CSV report exports.',
          ],
      tabDashboard: isAr ? 'لوحة اليوم' : 'Today Dashboard',
      tabPatient: isAr ? '1. تجربة لوحة اليوم' : '1. Today Dashboard',
      tabQueue: isAr ? 'طابور الانتظار' : 'Live Queue',
      tabEmr: isAr ? 'الـ EMR والأدوية' : 'Clinical EMR',
      tabBilling: isAr ? 'الفواتير والبوابة' : 'Billing & Portal',
    },

    workflow: {
      badge: isAr ? 'مسار العمل اليومي' : 'End-to-End Clinical Flow',
      title: isAr ? 'من الحجز المباشر حتى تسوية الفاتورة' : 'From Online Booking to Settled Invoice',
      subtitle: isAr
        ? 'تتبّع خطوات رحلة المريض والطبيب والاستقبال في تدفق مترابط يقلل أخطاء الورقيات والانتظار.'
        : 'Follow every stage of the patient and clinic journey inside a single connected workflow.',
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
      trialCta: isAr ? 'ابدأ تجربة 14 يوماً مجاناً' : 'Start 14-Day Free Trial',
      trialDisclaimer: isAr ? '14 يوماً مجاناً بدون بطاقة بنكية · تفعيل فوري' : '14-day free trial · No credit card required',
    },

    pricing: {
      badge: isAr ? 'باقات واضحة للعيادات' : 'Transparent Clinic Plans',
      title: isAr ? 'باقات تناسب احتياجات عيادتك' : 'Plans Tailored for Your Clinic',
      subtitle: isAr
        ? 'جميع الباقات تبدأ بفترة تجريبية مجانية لمدة 14 يوماً دون بطاقة بنكية، مع ترقية أو تبديل فوري من إعدادات العيادة.'
        : 'Every plan starts with a 14-day free trial without a credit card, and limits apply instantly upon upgrade.',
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
    },
  };
}

export type LandingCopy = ReturnType<typeof getLandingCopy>;

export function getCorePillars(lang: Lang): CorePillar[] {
  const isAr = lang === 'ar';
  return [
    {
      id: 'queue',
      title: isAr ? 'إدارة الطابور والمواعيد اللحظية' : 'Real-Time Queue & Appointments',
      desc: isAr
        ? 'تنظيم دخول المرضى وتحديث الحالة لحظياً عبر SignalR بين الاستقبال وغرفة الطبيب.'
        : 'Coordinate patient check-ins and room transitions with live SignalR updates.',
      icon: 'list-ordered',
      route: '/auth/login',
      routeLabel: isAr ? 'فتح لوحة العيادة' : 'Clinic Workspace',
    },
    {
      id: 'emr',
      title: isAr ? 'ملف طبي إلكتروني 9 أقسام' : '9-Tab Clinical EMR',
      desc: isAr
        ? 'ملاحظات SOAP، العلامات الحيوية، رموز ICD-10، وفحص تفاعلات الأدوية مع شريط الحساسية الدائم.'
        : 'SOAP notes, vitals, ICD-10 coding, allergy alerts, and drug-interaction support.',
      icon: 'clipboard-check',
      route: '/auth/login',
      routeLabel: isAr ? 'استعراض السجل الطبي' : 'Explore Clinical EMR',
    },
    {
      id: 'billing',
      title: isAr ? 'الفوترة والتقارير بالجنيه المصري' : 'EGP Invoicing & Reports',
      desc: isAr
        ? 'إصدار فواتير الكشف والإجراءات ومتابعة المدفوع والمتبقي مع تصدير PDF وExcel وCSV.'
        : 'Itemized EGP invoices, partial payments, and exportable PDF, Excel & CSV reports.',
      icon: 'receipt',
      route: '/register-clinic',
      routeLabel: isAr ? 'ابدأ تسجيل العيادة' : 'Register Clinic',
    },
    {
      id: 'portal',
      title: isAr ? 'بوابة المريض والحجز المباشر' : 'Direct Booking & Patient Portal',
      desc: isAr
        ? 'حجز موعد في 4 خطوات عبر /book مع بوابة خاصة للمريض لمتابعة المواعيد والروشتات والفواتير.'
        : '4-step direct online booking and a secure patient portal via MRN login.',
      icon: 'heart-pulse',
      route: '/auth/patient-login',
      routeLabel: isAr ? 'دخول بوابة المريض' : 'Patient Portal Login',
    },
  ];
}

export function getWorkflowSteps(lang: Lang): WorkflowStep[] {
  const isAr = lang === 'ar';
  return [
    {
      id: 'book',
      step: '01',
      badge: isAr ? 'الحجز المباشر' : 'Online Booking',
      icon: 'calendar-check',
      title: isAr ? 'حجز الموعد واختيار الطبيب' : 'Book Appointment Online',
      desc: isAr
        ? 'يختار المريض التخصص والطبيب والوقت المتاح عبر صفحة /book دون أي وسيط.'
        : 'Patients select specialty, doctor, and time slot directly via /book.',
      sampleTitle: isAr ? 'تم تأكيد حجز د. محمود الصافي — الباطنة' : 'Confirmed Dr. Mahmoud El-Safi — Internal Med',
      sampleMeta: isAr ? '10:30 AM · 30 دقيقة · إرسال التأكيد لبوابة المريض' : '10:30 AM · 30 mins · Synced to Patient Portal',
      samplePill: isAr ? 'مجدول' : 'Scheduled',
      route: '/book',
      routeLabel: isAr ? 'جرّب صفحة الحجز' : 'Try Booking Flow',
    },
    {
      id: 'queue',
      step: '02',
      badge: isAr ? 'الاستقبال والطابور' : 'Live Reception Queue',
      icon: 'radio',
      title: isAr ? 'تأكيد الوصول وتنبيه الطبيب' : 'Check-In & SignalR Sync',
      desc: isAr
        ? 'يؤكد الاستقبال وصول المريض فيتحول فوراً إلى حالة «في الانتظار» على شاشة الطبيب.'
        : 'Reception marks check-in and the doctor queue updates immediately.',
      sampleTitle: isAr ? 'أحمد عبد الحميد — رقم الدور #10391' : 'Ahmed Abdelhamid — Queue #10391',
      sampleMeta: isAr ? 'متوسط الانتظار الحالي: 12 دقيقة · مزامنة فورية عبر SignalR' : 'Current wait: 12 mins · Real-time SignalR hub',
      samplePill: isAr ? 'في الانتظار' : 'Waiting',
      route: '/auth/login',
      routeLabel: isAr ? 'دخول الطاقم الطبي' : 'Staff Login',
    },
    {
      id: 'emr',
      step: '03',
      badge: isAr ? 'الكشف السريري EMR' : 'Clinical Encounter',
      icon: 'stethoscope',
      title: isAr ? 'التشخيص وفحص تعارض الأدوية' : 'EMR & Drug Safety Check',
      desc: isAr
        ? 'يوثّق الطبيب الزيارة في 9 تبويبات مع رموز ICD-10 وفحص تعارض الأدوية الموصوفة.'
        : 'Clinicians record 9 encounter tabs with ICD-10 codes and safety warnings.',
      sampleTitle: isAr ? 'تحذير حساسية بنسيلين + فحص تفاعلات الروشتة' : 'Penicillin allergy strip + Rx interaction guard',
      sampleMeta: isAr ? 'توثيق SOAP، تحاليل، أشعة، وإحالات في شاشة واحدة' : 'SOAP, labs, imaging & referrals unified',
      samplePill: isAr ? 'داخل العيادة' : 'In Clinic',
      route: '/auth/login',
      routeLabel: isAr ? 'معاينة دخول الأطباء' : 'Doctor Access',
    },
    {
      id: 'portal',
      step: '04',
      badge: isAr ? 'الفاتورة وبوابة المريض' : 'Billing & Portal',
      icon: 'receipt',
      title: isAr ? 'تحصيل الفاتورة ووصول المريض' : 'Settlement & Portal Sync',
      desc: isAr
        ? 'تُسجَّل الدفعات بالجنيه المصري وتظهر الروشتة والفاتورة مباشرة في بوابة المريض.'
        : 'Payments settle in EGP while records and invoices unlock in /my-portal.',
      sampleTitle: isAr ? 'فاتورة INV-2026-2419 · بوابة المريض جاهزة' : 'Invoice INV-2026-2419 · Patient Portal Ready',
      sampleMeta: isAr ? 'دخول بالرقم الطبي MRN وتاريخ الميلاد للاطلاع والتنزيل' : 'MRN + DOB access to visits & billing',
      samplePill: isAr ? 'مكتمل' : 'Completed',
      route: '/auth/patient-login',
      routeLabel: isAr ? 'فتح بوابة المريض' : 'Open Patient Portal',
    },
  ];
}

export function getBookingEntryModes(lang: Lang) {
  const isAr = lang === 'ar';
  return [
    { id: 'book', name: isAr ? 'لديّ رقم ملف طبي (حجز موعد)' : 'Existing MRN (Book Visit)' },
    { id: 'register', name: isAr ? 'مريض جديد (إنشاء ملف مجاني)' : 'New Patient (Create Profile)' },
  ];
}

export function getCities(lang: Lang) {
  return getBookingEntryModes(lang);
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
    },
  ];
}

export function getFaqItems(lang: Lang) {
  const isAr = lang === 'ar';
  if (isAr) {
    return [
      {
        id: 'faq-1',
        q: 'ما الذي يميز MediQueue عن منصات الحجز الوسيطة؟',
        a: 'MediQueue هو نظام مستقل لإدارة العيادة والحجز المباشر: تحصل عيادتك على تسجيل مستقل، ملف طبي إلكتروني مع رموز التشخيص ICD-10، متابعة لحظية لطابور الانتظار، فوترة بالجنيه المصري، وبوابة خاصة للمريض.',
      },
      {
        id: 'faq-2',
        q: 'كيف تسجّل العيادة وتدخل إلى لوحة العمل الخاصة بها؟',
        a: 'يمكن للعيادة التسجيل عبر صفحة تسجيل العيادات، وبعدها يدخل الأطباء وفريق الاستقبال والإدارة من صفحة دخول العيادات وفق صلاحيات وأدوار محددة لكل مستخدم.',
      },
      {
        id: 'faq-3',
        q: 'ما أبرز إمكانيات الملف الطبي الإلكتروني داخل النظام؟',
        a: 'يتيح النظام توثيق الزيارات الطبية وتسجيل رموز التشخيص ICD-10 مع كل تشخيص، مع فحص تفاعلات الأدوية المدعوم بالذكاء الاصطناعي كأداة مساعدة للقرار الطبي، وإصدار الفواتير بالجنيه المصري.',
      },
      {
        id: 'faq-4',
        q: 'كيف يحافظ النظام على خصوصية وعزل بيانات كل عيادة؟',
        a: 'يعتمد النظام على عزل كامل لكل عيادة من خلال تصفية البيانات على مستوى الطلبات وعزل التحديثات اللحظية لكل عيادة، مع نظام صلاحيات وأدوار وسجل مراجعة يوثّق عمليات التعديل مع الفاعل والدور.',
      },
      {
        id: 'faq-5',
        q: 'ما الذي توفره بوابة المريض في MediQueue؟',
        a: 'يمكن للمريض حجز المواعيد إلكترونياً ومتابعة مواعيده وسجلاته الطبية وفواتيره من خلال بوابة المريض.',
      },
      {
        id: 'faq-6',
        q: 'هل يعمل النظام على الموبايل والتابلت داخل العيادة؟',
        a: 'نعم، واجهات النظام متوافقة مع شاشات الكمبيوتر والتابلت والهواتف الذكية لتسهيل متابعة الطابور في الاستقبال وتسجيل الزيارات من أي جهاز.',
      },
    ];
  }
  return [
    {
      id: 'faq-1',
      q: 'How does MediQueue differ from aggregator directories?',
      a: 'MediQueue is a dedicated clinic management and direct booking platform providing clinic registration, an EMR with ICD-10 diagnosis coding, real-time queue updates, EGP billing, and a patient portal.',
    },
    {
      id: 'faq-2',
      q: 'How do clinics register and sign in to their workspace?',
      a: 'Clinics can onboard through the clinic registration page, and staff members sign in via the clinic login page with role-based permissions.',
    },
    {
      id: 'faq-3',
      q: 'What clinical documentation tools are included in the EMR?',
      a: 'Clinicians can record ICD-10 codes with each diagnosis, use AI-assisted drug-interaction checks for decision support, and manage patient billing in EGP.',
    },
    {
      id: 'faq-4',
      q: 'How is clinic data isolated and audited?',
      a: 'MediQueue enforces tenant isolation using request-level filtering and tenant-scoped real-time updates, combined with role-based permissions and an audit log of write actions recording the actor and role.',
    },
    {
      id: 'faq-5',
      q: 'What can patients access through the patient portal?',
      a: 'Patients can book appointments online and review their appointments, medical records, and EGP invoices inside the patient portal.',
    },
    {
      id: 'faq-6',
      q: 'Does MediQueue work on tablets and mobile browsers?',
      a: 'Yes. The interface adapts cleanly across desktop, tablet, and mobile viewports for both clinic staff and patients.',
    },
  ];
}

export function getPricingPlans(lang: Lang) {
  const isAr = lang === 'ar';
  if (isAr) {
    return [
      {
        id: 'basic',
        name: 'Basic',
        priceLabel: 'مجانية للتجربة',
        periodLabel: '14 يوماً مجاناً',
        quotas: [
          { label: 'طبيب', value: '1' },
          { label: 'مريض', value: '100' },
          { label: 'حجز/شهر', value: '200' },
        ],
        desc: 'للعيادات الفردية التي تبدأ تنظيم الحجوزات والملف الطبي الإلكتروني.',
        featured: false,
        cta: 'ابدأ تجربة Basic',
        ctaRoute: '/register-clinic',
        features: [
          'حجز مواعيد أونلاين للمرضى',
          'الملف الطبي الإلكتروني EMR ورموز ICD-10',
          'إدارة الفواتير بالجنيه المصري EGP',
          'رابط مخصص للعيادة وبوابة المريض',
        ],
      },
      {
        id: 'pro',
        name: 'Pro',
        priceLabel: '299 ج.م',
        periodLabel: 'شهرياً بعد التجربة المجانية',
        quotas: [
          { label: 'أطباء', value: '5' },
          { label: 'مريض', value: '500' },
          { label: 'حجز/شهر', value: '1,000' },
        ],
        desc: 'للعيادات والمراكز التي تحتاج متابعة لحظية للطابور وإدارة الصلاحيات.',
        featured: true,
        cta: 'ابدأ بباقة Pro (14 يوم مجاناً)',
        ctaRoute: '/register-clinic',
        features: [
          'كل مزايا باقة Basic',
          'تحديثات لحظية لطابور العيادة عبر SignalR',
          'فحص تفاعلات الأدوية المدعوم بالـ AI',
          'صلاحيات لـ 5 أدوار + سجل مراجعة AuditLog',
        ],
      },
      {
        id: 'enterprise',
        name: 'Enterprise',
        priceLabel: '999 ج.م',
        periodLabel: 'شهرياً بعد التجربة المجانية',
        quotas: [
          { label: 'أطباء', value: '∞' },
          { label: 'مرضى', value: '∞' },
          { label: 'حجوزات', value: '∞' },
        ],
        desc: 'للمراكز الطبية الكبيرة التي تتطلب سعة غير محدودة وعزل بيانات كامل.',
        featured: false,
        cta: 'ابدأ بباقة Enterprise',
        ctaRoute: '/register-clinic',
        features: [
          'كل مزايا باقة Pro بسعة غير محدودة',
          'عزل بيانات العيادة وتحديثاتها اللحظية',
          'إدارة مركزية للطاقم الطبي والصلاحيات',
          'تصدير تقارير PDF وExcel وCSV لبيانات العيادة',
        ],
      },
    ];
  }
  return [
    {
      id: 'basic',
      name: 'Basic',
      priceLabel: 'Free Trial',
      periodLabel: '14-day free trial',
      quotas: [
        { label: 'Doctor', value: '1' },
        { label: 'Patients', value: '100' },
        { label: 'Visits/mo', value: '200' },
      ],
      desc: 'For solo practices organizing online bookings and clinical records.',
      featured: false,
      cta: 'Start Basic Trial',
      ctaRoute: '/register-clinic',
      features: [
        'Online patient appointment booking',
        '9-tab clinical EMR with ICD-10 diagnosis codes',
        'EGP billing and invoice management',
        'Patient portal (appointments, records, invoices)',
      ],
    },
    {
      id: 'pro',
      name: 'Pro',
      priceLabel: '299 EGP',
      periodLabel: 'per month after 14-day trial',
      quotas: [
        { label: 'Doctors', value: '5' },
        { label: 'Patients', value: '500' },
        { label: 'Visits/mo', value: '1,000' },
      ],
      desc: 'For multi-doctor clinics needing real-time queue sync and decision support.',
      featured: true,
      cta: 'Start Pro (14-Day Free)',
      ctaRoute: '/register-clinic',
      features: [
        'Everything in Basic',
        'Real-time queue updates via SignalR',
        'AI-assisted drug-interaction check (decision support)',
        '5-role RBAC + write audit log with actor & role',
      ],
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      priceLabel: '999 EGP',
      periodLabel: 'per month after 14-day trial',
      quotas: [
        { label: 'Doctors', value: '∞' },
        { label: 'Patients', value: '∞' },
        { label: 'Visits', value: '∞' },
      ],
      desc: 'For medical centers requiring unlimited capacity and isolated operations.',
      featured: false,
      cta: 'Start Enterprise',
      ctaRoute: '/register-clinic',
      features: [
        'Everything in Pro with unlimited capacity',
        'Strict tenant isolation & scoped live streams',
        'Centralized clinic staff and role setup',
        'Exportable clinic PDF, Excel & CSV reports',
      ],
    },
  ];
}
