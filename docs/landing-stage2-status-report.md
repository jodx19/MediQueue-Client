# MediQueue — Landing Stage 2 / D9 Status Report

> تاريخ التقرير: 2026-12-08
> الغرض: مراجعة مستقلة (Claude) للحالة الفعلية قبل الإنهاء أو الـ commit.
> كل الأرقام أدناه مأخوذة من working tree الحالي ومن build إنتاجي حقيقي، وليست منقولة من محادثة سابقة.

---

## 1. الملخص التنفيذي

- تعديلات Stage 2 موجودة فعليًا في working tree، وغير مُعمَّلة في أي commit.
- `ng build` الإنتاجي اكتمل ونتج عنه `dist/mediqueue-client/browser` بتاريخ **2026-12-08 17:16**، أي أن الكود الحالي يبني بنجاح.
- **القياس النهائي لا يطابق الادعاء:** تداخل شريط app-promo مع رابط التجربة المجانية على 375px **ما زال قائمًا (5354 px²)**، ومطلوب 0.
- **سكربت القياس الأصلي `s2-capture.mjs` غير موجود** في المشروع ولا تحت `E:\ITI\MY-Projects` ولا في temp. تم تعويضه بقياس مستقل (probe) وحفظ المخرجات في `docs/`، لكن خط القياس الأصلي غير قابل للتكرار كما هو.
- 5 نقاط D9: اثنتان مؤكدتان بالقياس (الطول، تركيز End)، وواحدة مؤكدة بعد إعادة تشغيل dev (NG0956 = 0)، واثنتان غير مكتملتين (التداخل، توحيد الألوان).
- حالة Jest الحقيقية: **89 نجحت / 17 فشلت / 106 إجمالي**، في **8 suites فاشلة** (وليس 5 كما ذُكر). لا توجد أي spec داخل `features/landing`.

---

## 2. حالة الفرع والـ commit

| البند | القيمة |
|---|---|
| المستودع الرئيسي | `feature/phase2-4-implementation` |
| Submodule العميل | `MediQueue-Client` |
| فرع العميل | `landing-stage1` |
| آخر commit في العميل | `7fab63e` — 2026-12-01 — "landing: Arabic RTL restored + stage 1 structure" |
| Stage 2 commit | **لا يوجد** (كما طُلب) |
| حالة root repo | `M MediQueue-Client`, `m MediQueue-Server`, + صورة غير متتبعة |

### تحذير مهم قبل أي commit

working tree في `MediQueue-Client` يحتوي **140 ملفًا** (+5577 / -6118)، منها:

- **50 ملفًا** خاصًا بالـ landing (37 معدل + 13 محذوف).
- **90 ملفًا خارج الـ landing** تمثل موجة تعريب/RTL شاملة للتطبيق + إعادة توليد API client:
  - 12 patient-portal، 11 clinical-visits، 9 auth، 9 shared، 7 invoices، 7 appointments… إلخ.
  - `src/app/core/api/mediqueue-api.ts` أُعيد توليده (إضافة `entityName` لـ audit-logs).
  - `tailwind.config.js` يحتوي تعديلات landing tokens مختلطة بتعديلات عامة.

**لا يجوز عمل commit من جذر المستودع** لأنه سيدخل تعديلات غير مرتبطة بالـ landing (وقد يحرّك submodule pointers). لو المطلوب commit للاندينج فقط، يجب أن يكون path-scoped على `src/app/features/landing` + `tailwind.config.js` بعد فصل تعديلات التوكنز.

---

## 3. ما تم تنفيذه فعليًا (D1 → D8) — بأدلة من الملفات

### D1 — الحذف والتنظيف
- محذوف فعليًا (13 ملفًا):
  - `announcement-bar` (html/scss/ts)
  - `live-ticker` (html/scss/ts)
  - `featured-doctors` (html/ts)
  - `offers` (html/ts)
  - `tenants-showcase` (html/ts)
  - `pricing.component.scss`
- لا توجد أي مراجع متبقية لهذه المكونات في `src`.
- `setTimeout(detectChanges)` اختفى (`detectChanges` = 0 مطابقة).
- `// TODO(Safi): real clinics` موجود في `landing.copy.ts:14`.
- لا توجد أي مراجع لـ ROI/حاسبة العائد في الـ landing.

### D2 / D3 — نظام التصميم
- `landing.tokens.scss`: 3 أسطح فقط (`bg #060D1A` / `surface #081122` / `elevated #09152C`)، 3 درجات نص (`#F1F5F9` / `#CBD5E1` / `#94A3B8`)، تيل أساسي + بنفسجي واحد.
- `tailwind.config.js → colors.lp` مطابق للتوكنز (10 ألوان lp).
- `font-black` = 0، `tracking-[-...]` = 0، `animate-*` = 0 داخل landing.
- `style=` داخل قوالب landing = **0**.
- `bg-clip-text` = **1** فقط (كلمة `title2Highlight` في الهيرو).
- المسافات موحدة عبر `lp-section` (`py-16 md:py-24` / `max-w-6xl`).

### D4 / D5 — التبسيط والـ Scroll Reveal
- الهيرو يحتوي شريط بحث واحد (3 حقول + CTA) يوجه إلى `/book` عبر `onSearchSubmit`.
- تجربة الـ 14 يومًا موجودة مرة واحدة في الهيرو (`hero.trialCta`).
- النافبار: 3 روابط ديسكتوب + زر لغة + دخول العيادات (5 عناصر)، بدون wrap؛ الموبايل له drawer.
- Pricing = Basic / Pro / Enterprise **بدون أسعار**.
- `ScrollRevealDirective` المشترك مستخدم في demo/faq/for-clinics/pricing/specialties (وليس نسخة محلية).
- `prefers-reduced-motion` محترم في `landing.shared.scss`.

### D6 / D7 / D8 — المحتوى والروابط والوصول
- أرقام/ادعاءات محذوفة: `HIPAA` = 0، `20-30%` = 0، `30 يوم` = 0، `5 دقائق` = 0، أسماء أطباء وهمية = 0.
- كل الروابط العامة المستخدمة موجودة في `app.routes.ts`:
  `/`, `/book`, `/register`, `/register-clinic`, `/auth/login`, `/auth/patient-login`.
- أيقونات lucide: 16 أيقونة ثابتة + الأيقونات الديناميكية (`arrow-left/right`, `spec.icon`) كلها موجودة في `lucide-angular/icons` (1705 أيقونة). لا يوجد اسم مفقود.
- `<main id="main-content">` موجود، skip-link موجود.
- تبويبات الديمو: `role="tablist"` + 3 `role="tab"` + 3 `role="tabpanel"`، `aria-selected`، `tabindex` roving، ومعالجة `End`.
- قائمة الموبايل: `role="dialog"`, `aria-modal`, focus trap، إرجاع التركيز لزر الفتح.
- `lang` / `dir` مربوطان بجذر الـ landing فقط (`div[lang][dir]`)، وليسا على `document`.

---

## 4. القياس الحقيقي (Production build)

تم تقديم `dist/mediqueue-client/browser` على localhost وتشغيل Playwright (Chromium) على:

| العرض | ارتفاع الصفحة | تداخل promo × trial CTA | lang/dir | tabs/panels | Console |
|---|---:|---:|---|---|---|
| 375×812 | **7813 px** | **5354 px²** ❌ | ar / rtl | 3 / 3 | 0 |
| 768×1024 | 5995 px | 0 ✅ | ar / rtl | 3 / 3 | 0 |
| 1280×900 | **4975 px** | 0 ✅ | ar / rtl | 3 / 3 | 0 |

### تفاصيل التداخل عند 375px
> المخرجات الخام: `docs/landing-stage2-measurements.json`

- رابط التجربة: `x=45.2, y=763.4, w=284.6, h=44` (من 763 إلى 807).
- شريط app-promo: `x=12, y=746, w=179.5, h=54` (من 746 إلى 800).
- التقاطع = **5354 px²**، أي أن الشريط يغطي الجزء الأيسر من الـ CTA عند أول تحميل.

**الخلاصة:** إصلاح D9 للتداخل لم يصل إلى 0. (الرقم القديم كان 6435، والتحسن طفيف فقط).

### تبويبات الديمو
- بعد `End` من أول تبويب: التركيز ينتقل إلى `demo-tab-emr` (آخر تبويب) ✅.
- بعد `Tab` من آخر تبويب: يخرج التركيز إلى رابط خارج الـ tablist ✅ (لا يبقى محبوسًا).
- النتيجة متسقة على 375 / 768 / 1280.

### NG0956
> المخرجات الخام: `docs/landing-stage2-ng0956.json`

- في build الإنتاجي: **0 تحذيرات console**.
- **تم التحقق في dev mode فعليًا** عبر `ng serve` + Playwright: تبديل اللغة AR↔EN ثلاث مرات، والنتيجة **`NG0956 = 0`** في كل التبديلات، ولا توجد أي تحذيرات/أخطاء console أخرى.
- كما تأكد أن `lang/dir` على جذر الـ landing فقط: `div` يتغير ar/rtl ↔ en/ltr بينما `<html lang>` يبقى `ar` ولا يتغير.
- فحصًا ستاتيكيًا: كل `@for` في الـ landing يستخدم مفتاحًا ثابتًا وفريدًا:
  - `track item.id` (FAQ)، `track plan.id`، `track spec.id`، `track city.id`، `track $index` للميزات.

---

## 5. الفجوات والمخاطر (مرتبة بالأولوية)

1. **🔴 تداخل app-promo على 375px = 5354 px² (المطلوب 0).**
   - الشريط `fixed left-3 bottom-12px`؛ الـ CTA في الهيرو يقع في نفس النطاق.
   - الحل المقترح: إما `hidden sm:flex` للشريط على الموبايل، أو `bottom-20` على الموبايل، أو إخفاؤه أثناء ظهور الهيرو.

2. **🔴 لا يوجد harness قياس أصلي (`s2-capture.mjs`) ولا artifacts خاصة به.**
   - البحث الشامل تحت `E:\ITI\MY-Projects` + temp لم يجد السكربت.
   - النتيجة: كل أرقام s2-after السابقة غير قابلة للتحقق/التكرار.
   - تم عمل probe مستقل وحفظ مخرجاته في `docs/landing-stage2-measurements.json` و`docs/landing-stage2-ng0956.json`، مع السكربتات `docs/landing-stage2-metrics-probe.mjs` و`docs/landing-stage2-ng0956-probe.mjs` (مؤقتة، وليست بديلًا عن harness داخل `e2e/`).

3. **🟠 توحيد الألوان غير مكتمل (ادعاء ≤ 12 لونًا غير مؤكد/غير محقق).**
   - الاستخدامات الخام المتبقية داخل landing:
     - `text-emerald-400` ×5، `bg-emerald-400/15` ×2، `text-amber-400` ×1.
     - `border-white/*` ×40، `bg-white/5..15` ×28، `bg-black/75` ×1.
   - `skip-link` يستخدم `focus:bg-teal-600` (وهو `#0F766E` في tailwind) وليس `lp-teal` (`#0D9488`) → درجتا تيل مختلفتان.
   - القياس Computed أظهر **15 لونًا أساسيًا** (3 surfaces + 3 نصوص + 4 براند + emerald + amber + white + black).
   - المطلوب قرار: هل الألوان الدلالية (emerald/amber) مستثناة من حد الـ 12؟ إن لم تكن، فهي مخالفة.

4. **🟢 NG0956 — تم التحقق (0).**
   - تحقق فعلي في dev mode عبر `ng serve` و3 تبديلات AR↔EN: لا تحذيرات.

5. **🟡 ادعاء "5 ملفات اختبار قديمة" غير دقيق.**
   - الفعلي: **8 suites فاشلة** من 11، و17 اختبارًا فاشلًا.
   - لا توجد أي spec داخل الـ landing، لذا الفشل خارج نطاق Stage 2، لكنه ليس 5 ملفات.

6. **🟡 محتوى/ادعاء غير موثق متبقٍ:**
   - `hero.title2Prefix`: "Book **Top Rated** Doctors in" / "احجز **أفضل** دكتور في" — ادعاء تفوق غير موثق (D6 كان يستهدف إزالة الادعاءات).
   - صورة الهيرو خارجية من `images.unsplash.com` — اعتماد شبكي خارجي غير موجود في assets، ويؤثر على offline/performance والخصوصية.

7. **🟡 طول صفحة الموبايل 7813px** (مقابل 4975 على 1280). ليس ضمن معايير D9 المذكورة، لكنه يستحق مراجعة UX.

8. **🟢 ملاحظات صغيرة:**
   - `landing.tokens.scss` يعلن أن `tailwind.config.js` هو "SINGLE SOURCE OF TRUTH" لكنه يعيد تعريف نفس الألوان كـ Sass vars — ازدواجية تحتاج توثيقًا أو توحيدًا.
   - `#F1F5F9` مكتوب hard-coded في SVG اللوجو، و`logoTokens` في TS — قيم palette مكررة وليست توكنز.

---

## 6. الاختبارات (Jest) — نتيجة فعلية

```
Test Suites: 8 failed, 3 passed, 11 total
Tests:       17 failed, 89 passed, 106 total
Time:        124.441 s
```

- لا يوجد `*.spec.ts` داخل `src/app/features/landing`.
- أمثلة على الفشل: `api-response.interceptor.spec.ts` (توقعات `isSuccess` + timeout).
- هذا يطابق أرقام 89/17، لكن **لا يطابق** "5 ملفات".

---

## 7. خطوات الإنهاء المقترحة (بالترتيب)

1. **إصلاح التداخل على 375** ثم إعادة قياس 375 فقط حتى `overlap = 0`.
2. **إضافة سكربت القياس إلى المستودع** (`e2e/landing-metrics.mjs`) مع مخرجات JSON ولقطات، وتشغيله على 375/768/1280.
3. ~~تشغيل dev mode والتأكد من NG0956~~ ✅ **تم: 0 تحذيرات عبر 3 تبديلات AR↔EN.**
4. **قرار الألوان:** إما استبدال `teal-600` في skip-link بـ `lp-teal` وتوثيق emerald/amber كألوان دلالية مستثناة، أو تحويلها لتوكنز.
5. **إزالة/تعديل "Top Rated/أفضل"** إن كان D6 يمنع الادعاءات غير الموثقة، وتثبيت صورة الهيرو محليًا.
6. **فصل الـ commit:** commit للاندينج فقط (`src/app/features/landing` + تعديلات tailwind الخاصة بالـ lp) وترك موجة التعريب/الـ API خارج الـ commit.
7. بعدها: تشغيل `ng build` نهائي + تقرير D9 مبني على artifacts محفوظة.

---

## 8. أوامر إثبات سريعة

```powershell
cd MediQueue-Client
git branch --show-current           # landing-stage1
git log -1 --oneline                # 7fab63e (لا commit جديد)
git status --short -- src/app/features/landing | Measure-Object -Line   # 50
npx jest --silent                   # 89 passed / 17 failed
```

**ملفات الأدلة المضافة (غير متتبعة):**
- `docs/landing-stage2-status-report.md` (هذا التقرير)
- `docs/landing-stage2-measurements.json`
- `docs/landing-stage2-ng0956.json`
- `docs/landing-stage2-metrics-probe.mjs`
- `docs/landing-stage2-ng0956-probe.mjs`

---

## 9. الحكم النهائي

Stage 2 (D1→D8) **منفذ ومبني بنجاح**، لكن **D9 غير مكتمل**:
- ✅ الطول على 1280 (4975 < 5296)
- ✅ تركيز تبويبات الديمو
- ✅ NG0956 = 0 (تم التحقق في dev mode)
- ❌ التداخل على 375 (5354 px²)
- ❌/⚠️ توحيد الألوان (15 لونًا أساسيًا + استخدامات خام)

ولا يمكن اعتبار "s2-after" موثقًا قبل حفظ سكربت القياس ونتائجه داخل المستودع.
