import type { Lang } from './landing.copy';

export type AssistantAudience = 'all' | 'clinic' | 'patient';

export interface AssistantAction {
  label: string;
  route?: string;
  queryParams?: Record<string, string>;
  anchor?: string;
  primary?: boolean;
}

export interface AssistantReply {
  text: string;
  badge?: string;
  actions?: AssistantAction[];
}

export interface AssistantSuggestion {
  id: string;
  audience: AssistantAudience;
  label: string;
  query: string;
}

export interface AssistantHistoryItem {
  sender: 'user' | 'assistant';
  text: string;
}

export interface LandingAssistantTransport {
  reply(
    query: string,
    audience: AssistantAudience,
    lang: Lang,
    history?: AssistantHistoryItem[],
  ): Promise<AssistantReply>;
}

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}

function matchesAny(text: string, keywords: string[]): boolean {
  return keywords.some((kw) => {
    const normalized = normalizeText(kw);
    if (/^[a-z0-9\s-]+$/.test(normalized)) {
      const escaped = normalized.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`\\b${escaped}\\b`, 'i').test(text);
    }
    return text.includes(normalized);
  });
}

export function getAssistantSuggestions(lang: Lang, audience: AssistantAudience): AssistantSuggestion[] {
  const isAr = lang === 'ar';
  const all: AssistantSuggestion[] = isAr
    ? [
        { id: 's-clinic', audience: 'clinic', label: 'كيف أسجّل عيادتي؟', query: 'كيف أسجّل عيادتي وما مدة التجربة؟' },
        { id: 's-plans', audience: 'clinic', label: 'الباقات والأسعار', query: 'ما هي الباقات والأسعار والحدود؟' },
        { id: 's-emr', audience: 'clinic', label: 'مزايا الـ EMR وSignalR', query: 'ما إمكانيات الملف الطبي والطابور؟' },
        { id: 's-sec', audience: 'clinic', label: 'أمان وعزل البيانات', query: 'كيف تحفظون خصوصية وعزل بيانات العيادة؟' },
        { id: 's-book', audience: 'patient', label: 'كيف أحجز موعداً؟', query: 'كيف أحجز موعد كشف كمريض؟' },
        { id: 's-portal', audience: 'patient', label: 'بوابة المريض والروشتة', query: 'أين أتابع مواعيدي والروشتات والفواتير؟' },
        { id: 's-app', audience: 'patient', label: 'هل يوجد تطبيق موبايل؟', query: 'هل يوجد تطبيق موبايل iOS وAndroid؟' },
      ]
    : [
        { id: 's-clinic', audience: 'clinic', label: 'How to register a clinic?', query: 'How do I register my clinic and how long is the trial?' },
        { id: 's-plans', audience: 'clinic', label: 'Plans & Pricing', query: 'What are the clinic plans, pricing, and limits?' },
        { id: 's-emr', audience: 'clinic', label: 'EMR & SignalR Queue', query: 'What is included in the clinical EMR and queue?' },
        { id: 's-sec', audience: 'clinic', label: 'Data Isolation & RBAC', query: 'How is clinic data isolated and secured?' },
        { id: 's-book', audience: 'patient', label: 'How to book a visit?', query: 'How do I book an appointment as a patient?' },
        { id: 's-portal', audience: 'patient', label: 'Patient Portal Access', query: 'Where can I view my appointments, prescriptions, and invoices?' },
        { id: 's-app', audience: 'patient', label: 'Mobile App Status', query: 'Is there an iOS or Android mobile app?' },
      ];

  if (audience === 'all') return all;
  return all.filter((s) => s.audience === audience);
}

/**
 * Hybrid transport: calls MediQueue-Server's stateless POST /api/public/assistant/chat
 * (backed by any configured free OpenAI-compatible LLM: Groq, Gemini, OpenRouter, etc.)
 * via fetch so global auth/404/500 interceptors are never triggered on the public landing page.
 * Silently falls back to LocalGuidedAssistantTransport if the server is offline or unconfigured.
 */
export class HybridLandingAssistantTransport implements LandingAssistantTransport {
  private readonly fallback = new LocalGuidedAssistantTransport();

  constructor(private readonly apiBaseUrl: string) {}

  async reply(
    query: string,
    audience: AssistantAudience,
    lang: Lang,
    history: AssistantHistoryItem[] = [],
  ): Promise<AssistantReply> {
    const base = this.apiBaseUrl.replace(/\/+$/, '');
    if (!base) {
      return this.fallback.reply(query, audience, lang);
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 14000) : null;

    try {
      const response = await fetch(`${base}/api/public/assistant/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          audience,
          lang,
          history: history.slice(-6),
        }),
        signal: controller?.signal,
      });

      if (!response.ok) {
        return this.fallback.reply(query, audience, lang);
      }

      const json = (await response.json()) as Record<string, unknown>;
      const payload = (
        json && typeof json === 'object' && json['isSuccess'] === true && json['data']
          ? json['data']
          : json
      ) as {
        text?: string;
        badge?: string;
        actions?: AssistantAction[];
        usedLiveModel?: boolean;
      };

      if (payload?.usedLiveModel && payload.text?.trim()) {
        return {
          text: payload.text.trim(),
          badge: payload.badge?.trim() || (lang === 'ar' ? 'مساعد AI' : 'AI Assistant'),
          actions: Array.isArray(payload.actions) ? payload.actions : [],
        };
      }

      return this.fallback.reply(query, audience, lang);
    } catch {
      return this.fallback.reply(query, audience, lang);
    } finally {
      if (timeoutId !== null) clearTimeout(timeoutId);
    }
  }
}
export class LocalGuidedAssistantTransport implements LandingAssistantTransport {
  async reply(query: string, audience: AssistantAudience, lang: Lang): Promise<AssistantReply> {
    const isAr = lang === 'ar';
    const q = normalizeText(query);

    // 1. Medical Safety Guardrail — never diagnose or prescribe
    if (matchesAny(q, [
      'علاج', 'تشخيص', 'جرعه', 'صداع', 'سخونيه', 'الم', 'مغص', 'مرض', 'دواء ل', 'وصفه ل', 'تحليل',
      'symptom', 'symptoms', 'diagnosis', 'diagnose', 'prescribe', 'prescription', 'dosage', 'dose', 'pain', 'fever', 'medicine', 'treat',
    ])) {
      return isAr
        ? {
            badge: 'تنبيه سلامة طبية',
            text: 'هذا المساعد مخصص للإرشاد حول استخدام منصة MediQueue وحجز المواعيد وإدارة العيادات فقط، ولا يقدم استشارات أو تشخيصات أو جرعات طبية. لحالتك الصحية، يرجى حجز موعد مع الطبيب المختص.',
            actions: [
              { label: 'احجز موعداً مع طبيب', route: '/book', primary: true },
            ],
          }
        : {
            badge: 'Medical Safety Notice',
            text: 'This assistant only answers questions about using MediQueue, booking visits, and clinic onboarding. It cannot provide medical diagnoses, prescriptions, or dosing advice. Please book an appointment with a qualified clinician.',
            actions: [
              { label: 'Book a Doctor Visit', route: '/book', primary: true },
            ],
          };
    }

    // 2. Mobile App (Coming Soon + Responsive Web Now)
    if (matchesAny(q, ['تطبيق', 'موبايل', 'ايفون', 'اندرويد', 'اب ستور', 'بلاي', 'mobile', 'mobile app', 'app', 'apps', 'ios', 'android', 'app store', 'google play'])) {
      return isAr
        ? {
            badge: 'انتظر التطبيق قريباً',
            text: 'تطبيق MediQueue للهواتف الذكية (iOS وAndroid) قيد التجهيز حالياً. في الوقت الحالي يمكنك استخدام كامل بوابة المريض ولوحة العيادة مباشرة من متصفح الهاتف لأن جميع الواجهات متجاوبة.',
            actions: [
              { label: 'تفاصيل التطبيق القادم', anchor: 'mobile-app-soon', primary: true },
              { label: 'فتح بوابة المريض الآن', route: '/auth/patient-login' },
            ],
          }
        : {
            badge: 'Mobile App Coming Soon',
            text: 'Our native iOS & Android app is currently in preparation. Meanwhile, the full Patient Portal and Clinic Workspace run smoothly inside your mobile web browser right now.',
            actions: [
              { label: 'App Coming Soon Details', anchor: 'mobile-app-soon', primary: true },
              { label: 'Open Web Portal Now', route: '/auth/patient-login' },
            ],
          };
    }

    // 3. Pricing, Quotas, Free Trial
    if (matchesAny(q, ['باقه', 'باقات', 'اسعار', 'سعر', 'اشتراك', 'تجربه', 'مجاني', 'فلوس', 'بكام', 'خطه', 'pro', 'basic', 'enterprise', 'price', 'pricing', 'plan', 'plans', 'trial', 'cost'])) {
      return isAr
        ? {
            badge: 'الباقات والتجربة المجانية',
            text: 'تبدأ كل العيادات بفترة تجربة مجانية 14 يوماً بدون بطاقة بنكية:\n• Basic: مجانية للتجربة (1 طبيب، 100 مريض، 200 حجز/شهر).\n• Pro: 299 ج.م/شهر بعد التجربة (5 أطباء، 500 مريض، 1,000 حجز/شهر + SignalR + فحص تعارض الأدوية).\n• Enterprise: 999 ج.م/شهر (سعة غير محدودة + عزل كامل وتصدير تقارير).',
            actions: [
              { label: 'جرّب 14 يوماً مجاناً', route: '/register-clinic', queryParams: { plan: 'pro' }, primary: true },
              { label: 'عرض قسم الباقات', anchor: 'pricing' },
            ],
          }
        : {
            badge: 'Plans & 14-Day Trial',
            text: 'All clinics start with a 14-day free trial (no card required):\n• Basic: Free trial tier (1 doctor, 100 patients, 200 visits/mo).\n• Pro: 299 EGP/mo after trial (5 doctors, 500 patients, 1,000 visits/mo + SignalR + AI drug check).\n• Enterprise: 999 EGP/mo (unlimited capacity + full isolation & exports).',
            actions: [
              { label: 'Start 14-Day Free Trial', route: '/register-clinic', queryParams: { plan: 'pro' }, primary: true },
              { label: 'Compare Plans', anchor: 'pricing' },
            ],
          };
    }

    // 4. Clinic Registration / Onboarding
    if (matchesAny(q, ['سجل عياد', 'تسجيل عياد', 'عياده جديده', 'انشاء عياده', 'كيف اسجل', 'كيف ابدا', 'عياده', 'register clinic', 'onboard', 'onboarding', 'signup', 'clinic'])) {
      return isAr
        ? {
            badge: 'تسجيل العيادات',
            text: 'يمكنك تسجيل عيادتك في دقيقتين عبر اختيار اسم العيادة والـ Subdomain وإدخال بيانات مدير العيادة، لتحصل فوراً على بيئة عمل مستقلة وتجربة مجانية 14 يوماً.',
            actions: [
              { label: 'سجّل عيادتك الآن', route: '/register-clinic', primary: true },
              { label: 'دخول العيادات المسجلة', route: '/auth/login' },
            ],
          }
        : {
            badge: 'Clinic Onboarding',
            text: 'You can provision your clinic workspace in minutes by choosing your clinic name, subdomain, and admin credentials, unlocking a 14-day free trial immediately.',
            actions: [
              { label: 'Register Your Clinic', route: '/register-clinic', primary: true },
              { label: 'Clinic Login', route: '/auth/login' },
            ],
          };
    }

    // 5. Patient Booking & Patient Portal
    if (matchesAny(q, ['احجز', 'حجز', 'موعد', 'كشف', 'مريض', 'روشته', 'فاتور', 'بوابه', 'رقم طبي', 'mrn', 'book', 'booking', 'appointment', 'appointments', 'patient', 'portal', 'visit'])) {
      return isAr
        ? {
            badge: 'خدمات المرضى والحجز',
            text: 'يمكنك حجز موعد من صفحة الحجز المباشر بإدخال رقمك الطبي (MRN) واختيار التخصص والطبيب والوقت المتاح. وإذا لم يكن لديك ملف طبي بعد، يمكنك إنشاء ملف مريض جديد مجاناً أو الدخول لبوابة المريض لمتابعة مواعيدك وروشتاتك وفواتيرك.',
            actions: [
              { label: 'احجز موعداً الآن', route: '/book', primary: true },
              { label: 'إنشاء ملف مريض جديد', route: '/register' },
              { label: 'دخول بوابة المريض', route: '/auth/patient-login' },
            ],
          }
        : {
            badge: 'Patient Booking & Portal',
            text: 'Book directly using your Medical Record Number (MRN) to pick a specialty, doctor, and open slot. New patients can create a free profile first, and registered patients can view appointments, prescriptions, and EGP invoices in the Patient Portal.',
            actions: [
              { label: 'Book Appointment', route: '/book', primary: true },
              { label: 'Create Patient Profile', route: '/register' },
              { label: 'Patient Portal Login', route: '/auth/patient-login' },
            ],
          };
    }

    // 6. Security, Isolation, RBAC, AuditLog
    if (matchesAny(q, ['امان', 'حمايه', 'خصوصيه', 'عزل', 'صلاحيات', 'ادوار', 'مراجعه', 'audit', 'security', 'privacy', 'isolation', 'isolated', 'tenant', 'role', 'roles', 'rbac'])) {
      return isAr
        ? {
            badge: 'الأمان وعزل البيانات',
            text: 'كل عيادة تعمل داخل حدود Tenant معزولة بالكامل على مستوى الطلبات وتحديثات SignalR، مع 5 أدوار صلاحيات محددة (Admin, Doctor, Receptionist, Patient, SuperAdmin) وسجل مراجعة AuditLog يوثّق عمليات التعديل بالفاعل والتوقيت.',
            actions: [
              { label: 'تفاصيل العيادات والأمان', anchor: 'for-clinics', primary: true },
              { label: 'الأسئلة الشائعة', anchor: 'faq' },
            ],
          }
        : {
            badge: 'Security & Tenant Isolation',
            text: 'Every clinic runs inside strict per-tenant boundaries across API requests and SignalR groups, paired with 5-role RBAC permissions and an AuditLog recording write operations with actor and timestamp.',
            actions: [
              { label: 'Clinic Security Overview', anchor: 'for-clinics', primary: true },
              { label: 'Read FAQ', anchor: 'faq' },
            ],
          };
    }

    // 7. EMR, SignalR, Drug Interaction, Billing, Reports
    if (matchesAny(q, ['ملف طبي', 'سجل', 'تشخيص', 'ادويه', 'تعارض', 'طابور', 'انتظار', 'فواتير', 'تقارير', 'pdf', 'excel', 'csv', 'emr', 'icd', 'icd-10', 'signalr', 'queue', 'drug', 'billing', 'report', 'reports'])) {
      return isAr
        ? {
            badge: 'مكونات المنظومة السريرية',
            text: 'تشمل المنظومة ملف زيارة من 9 تبويبات (SOAP، العلامات الحيوية، التشخيص بـ ICD-10، الروشتات مع فحص تعارض الأدوية بالذكاء الاصطناعي للطبيب، التحاليل، الأشعة، الإجراءات، الإحالات، والمرفقات)، بالإضافة لطابور SignalR لحظي وفواتير EGP وتصدير PDF/Excel/CSV.',
            actions: [
              { label: 'شاهد الجولة التفاعلية الآن', anchor: 'demo-section', primary: true },
              { label: 'دخول العيادات', route: '/auth/login' },
            ],
          }
        : {
            badge: 'Clinical EMR & Operations',
            text: 'MediQueue includes a 9-tab encounter workspace (SOAP, vitals, ICD-10 diagnosis coding, prescriptions with doctor AI drug-interaction checks, labs, imaging, procedures, referrals, attachments), live SignalR queue sync, EGP billing, and PDF/Excel/CSV exports.',
            actions: [
              { label: 'Explore Live Tour', anchor: 'demo-section', primary: true },
              { label: 'Clinic Login', route: '/auth/login' },
            ],
          };
    }

    // 8. Login / Staff Access
    if (matchesAny(q, ['دخول', 'تسجيل دخول', 'حساب', 'موظف', 'طبيب', 'استقبال', 'login', 'sign in', 'staff'])) {
      return isAr
        ? {
            badge: 'بوابات الدخول',
            text: 'اختر بوابة الدخول المناسبة لك: بوابة الطاقم الطبي والإدارة (الأطباء، الاستقبال، مدير العيادة) أو بوابة المريض بالرقم الطبي MRN.',
            actions: [
              { label: 'دخول العيادات والطاقم', route: '/auth/login', primary: true },
              { label: 'دخول بوابة المريض', route: '/auth/patient-login' },
            ],
          }
        : {
            badge: 'Sign-In Portals',
            text: 'Choose the right sign-in portal: Clinic Staff Workspace (Admins, Doctors, Reception) or Patient Portal using your MRN.',
            actions: [
              { label: 'Clinic Staff Login', route: '/auth/login', primary: true },
              { label: 'Patient Portal Login', route: '/auth/patient-login' },
            ],
          };
    }

    // 9. Smart Honest Fallback
    const audienceHint = audience === 'patient'
      ? (isAr ? 'يمكنني مساعدتك في حجز موعد أو الدخول لبوابة المريض أو متابعة حالة التطبيق.' : 'I can guide you to book a visit, open the Patient Portal, or check mobile app status.')
      : (isAr ? 'يمكنني شرح الباقات، التجربة المجانية 14 يوماً، تسجيل عيادتك، ملف الـ EMR، الطابور اللحظي، أو حجز المرضى.' : 'I can explain clinic plans, the 14-day free trial, onboarding, EMR tools, live queue sync, or patient booking.');

    return isAr
      ? {
          badge: 'إرشاد ذكي',
          text: `${audienceHint}\nاختر مساراً سريعاً بالأسفل أو اكتب سؤالك بكلمات مثل: "الباقات"، "تسجيل عيادة"، "حجز موعد"، أو "تطبيق الموبايل".`,
          actions: [
            { label: 'سجّل عيادتك (14 يوم مجاناً)', route: '/register-clinic', primary: true },
            { label: 'احجز موعداً', route: '/book' },
            { label: 'شاهد النظام عملياً', anchor: 'demo-section' },
          ],
        }
      : {
          badge: 'Platform Guide',
          text: `${audienceHint}\nPick a shortcut below or ask about: "plans", "register clinic", "book appointment", or "mobile app".`,
          actions: [
            { label: 'Start 14-Day Clinic Trial', route: '/register-clinic', primary: true },
            { label: 'Book Appointment', route: '/book' },
            { label: 'Explore Live Tour', anchor: 'demo-section' },
          ],
        };
  }
}
