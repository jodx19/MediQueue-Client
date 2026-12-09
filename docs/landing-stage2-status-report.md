# MediQueue — Landing Stage 2 / D9 Final Status Report

> تاريخ التقرير: 2026-12-08، محدّث 2026-12-09 (FAB + scroll-away + تعريف الألوان + focus retention) 
> الغرض: مراجعة مستقلة (Claude) للحالة الفعلية قبل الإنهاء.
> كل الأرقام من working tree الحالي ومن build إنتاجي حقيقي، وليست منقولة من محادثة سابقة.

---

## 1. الملخص التنفيذي

| البند | النتيجة |
|---|---|
| Checkpoint commit | ✅ `d92cda0` — 56 ملفًا (50 landing + tailwind + 5 docs) |
| Baseline Jest @ `7fab63e` | 8 suites فاشلة / 17 tests / 89 ناجحة |
| Current Jest | **نفس الأرقام بالظبط** — لا فشل سببه شغل الاندينج |
| Build بعد الـ FAB | ✅ نجح — **17 تحذير** (CommonJS: canvg/html2canvas) |
| promo على الموبايل | ✅ FAB 48×48 + scroll-away — موجود في DOM عند scroll=0 لكن **hidden + inert** |
| تداخل promo × (trial / form / submit) @375/390/414 — scroll=0 | **0 / 0 / 0** ✅ (promo غير مرئي/غير تفاعلي) |
| تداخل promo × تاب EMR @768 — scroll=0 | **0 px²** ✅ |
| تداخل FAB **وهو ظاهر** مع العناصر الظاهرة (AR+EN) | ✅ 0 على 375/390/414 — ⚠️ **5785 px² (AR) / 4767 px² (EN) @768** مع رابط كارت تخصص |
| الحفاظ على التركيز عند إخفاء الـ FAB | ✅ ينتقل إلى `<main id="main-content">` — لا يرجع إلى `body` |
| ارتفاع الصفحة @1280 | 4975 px ✅ (< 5296) — والارتفاعات الخمسة مطابقة تمامًا |
| ألوان الأساسية (تعريف دقيق) | **13** إجمالي / **11** بعد استثناء emerald + amber — الحد الجديد ≤12 غير دلالي ✅ (قرار المالك) |
| NG0956 في dev | **0** ✅ |
| `s2-capture.mjs` الأصلي | ❌ غير موجود — القياس البديل موثّق أدناه |

---

## 2. حالة Git

| البند | القيمة |
|---|---|
| المستودع الرئيسي | `feature/phase2-4-implementation` |
| Submodule العميل | `MediQueue-Client` |
| فرع العميل | `landing-stage1` |
| Checkpoint commit | `d92cda0` — "wip(landing): stage 2 checkpoint (pre-fix)" |
| Fix commit #1 | `fix(landing): mobile promo overlap + skip-link color token` |
| Fix commit #2 | `fix(landing): promo FAB + scroll-away on mobile` |
| Fix commit #3 | `fix(landing): promo FAB focus retention` |
| ملفات الـ checkpoint | 50 landing + `tailwind.config.js` + 5 `docs/landing-stage2-*` |
| ملفات خارج الاندينج | **89 ملفًا** (تعريب/RTL + API client) — ما زالت unstaged كما هي |
| `git add -A` / `-a` | لم يُستخدم |

`tailwind.config.js` أُدرج في الـ checkpoint لأنه **بالكامل** تعديلات landing tokens (`colors.lp` + إزالة ظلال التيل القديمة) — تم مراجعة الـ diff كاملًا قبل الإضافة.

---

## 3. ما تم تنفيذه فعليًا (D1 → D8)

### D1 — الحذف والتنظيف
- محذوف (13 ملفًا): `announcement-bar` (3)، `live-ticker` (3)، `featured-doctors` (2)، `offers` (2)، `tenants-showcase` (2)، `pricing.component.scss` (1).
- لا مراجع متبقية لهذه المكونات في `src`.
- `setTimeout(detectChanges)` اختفى (`detectChanges` = 0).
- `// TODO(Safi): real clinics` موجود في `landing.copy.ts:14`.
- لا مراجع لـ ROI/حاسبة العائد.

### D2 / D3 — نظام التصميم
- `landing.tokens.scss`: 3 أسطح (`#060D1A` / `#081122` / `#09152C`)، 3 نصوص (`#F1F5F9` / `#CBD5E1` / `#94A3B8`)، تيل + بنفسجي.
- `tailwind.config.js → colors.lp`: 10 ألوان lp مطابقة.
- `font-black` = 0، `tracking-[-...]` = 0، `animate-*` = 0 داخل landing.
- `style=` داخل قوالب landing = **0**.
- `bg-clip-text` = **1** (كلمة واحدة في الهيرو).
- المسافات موحدة عبر `lp-section` (`py-16 md:py-24`).

### D4 / D5 — التبسيط و Scroll Reveal
- شريط بحث واحد (3 حقول + CTA) يوجه إلى `/book`.
- تجربة 14 يومًا مرة واحدة في الهيرو.
- النافبار: 3 روابط ديسكتوب + لغة + دخول العيادات؛ موبايل drawer.
- Pricing = Basic / Pro / Enterprise بدون أسعار.
- `ScrollRevealDirective` المشترك مستخدم، مع احترام `prefers-reduced-motion`.

### D6 / D7 / D8 — المحتوى والروابط والوصول
- `HIPAA` = 0، `20-30%` = 0، `30 يوم` = 0، `5 دقائق` = 0، أسماء أطباء وهمية = 0.
- الروابط المستخدمة كلها موجودة في `app.routes.ts`: `/`, `/book`, `/register`, `/register-clinic`, `/auth/login`, `/auth/patient-login`.
- 16 أيقونة ثابتة + الديناميكية كلها موجودة في `lucide-angular/icons` (1705 أيقونة).
- `<main id="main-content">` + skip-link.
- تبويبات: `tablist` + 3 `tab` + 3 `tabpanel`، `aria-selected`، roving `tabindex`، معالجة `End`.
- موبايل: `dialog` + `aria-modal` + focus trap + إرجاع التركيز.
- `lang/dir` على جذر الـ landing فقط.

---

## 4. قياس ما بعد الـ FAB (Production build)

> **تنبيه منهجي:** `s2-capture.mjs` الأصلي غير موجود في المشروع ولا في temp. القياس أدناه بسكربت بديل `docs/landing-stage2-metrics-probe.mjs` + `docs/landing-stage2-fab-probe.mjs`، والمقارنة بالقياس القديم **ليست 1:1**. مقياس «تقاطع bounding boxes» نفسه مستخدم، لذا أرقام التداخل قابلة للمقارنة المباشرة.

### 4.1 التداخل عند scroll = 0 (معيار القبول)

| العرض | ارتفاع الصفحة | promo عند scroll=0 | promo × trial | × form | × submit | × EMR tab | Console |
|---|---:|---|---:|---:|---:|---:|---:|
| 375×812 | 7813 px | موجود — hidden + inert | **0** | **0** | **0** | 0 | 0 |
| 390×844 | 7661 px | موجود — hidden + inert | **0** | **0** | **0** | 0 | 0 |
| 414×896 | 7460 px | موجود — hidden + inert | **0** | **0** | **0** | 0 | 0 |
| 768×1024 | 5995 px | موجود — hidden + inert | **0** | **0** | **0** | **0** | 0 |
| 1280×900 | 4975 px | موجود — hidden + inert | **0** | **0** | **0** | 0 | 0 |

**كيف تحقق الصفر:** الـ promo أصبح دائمًا في DOM (لإصلاح ضياع التركيز)، لكنه عند scroll=0 يحمل `visibility: hidden` + `inert` + `aria-hidden="true"` + `pointer-events-none`. أي أنه غير مرئي وغير قابل للتركيز/النقر — فلا يغطي أي CTA أو حقل بصريًا ولا وظيفيًا. الـ probe أكد لكل عرض: `promoInDom = true`، `promoVisible = false`، `promoInert = true`، و`visibility = hidden`.

> **ملاحظة اتخاذ قرار:** بهذا التغيير لم يعد الصفر سببه «غياب العنصر من DOM» بل «إخفاؤه بـ visibility + inert». الصفر البصري والوظيفي محقق، لكن العنصر `position: fixed` ما زال يشغل مساحة layout (invisible) — لا يظهر ولا يستقبل أحداثًا.

### 4.2 سلوك FAB + الوصول (`docs/landing-stage2-fab-a11y.json`)

| الفحص | النتيجة |
|---|---|
| عند scroll=0 | موجود في DOM، **hidden + inert**، وغير قابل للتركيز ✅ |
| `Tab` × 30 من القمة | لا يصل إلى الـ promo أبدًا (`focusableAtTop = false`) ✅ |
| بعد scroll لتحت (1400px) | **مخفي** ✅ (scroll-away: `visibility: hidden` + `inert`) |
| بعد scroll لفوق (−400px) | **ظاهر** ✅ (`visibility: visible`، `inert` مزال) |
| حجم FAB على 375 | **48×48 px** ✅ (≥ 44) |
| `aria-label` | «تطبيق الموبايل: اعرض التفاصيل» ✅ |
| `aria-haspopup` | `dialog` ✅ |
| وصول بالكيبورد | `Tab` يوصل للـ FAB، `:focus-visible` = true ✅ |
| حلقة التركيز | `box-shadow: rgb(6,13,26) 0 0 0 2px, rgb(45,212,191) 0 0 0 4px` ✅ |
| `Enter` | يفتح `role="dialog"` بعنوان «تطبيق MediQueue للهواتف قريباً» ✅ |
| `Escape` | يقفل المودال ✅ |
| الإغلاق الدائم | زر «لا تعرض هذا التنبيه مرة أخرى» داخل المودال ✅ (وبعد الضغط: promo اختفى) |
| `prefers-reduced-motion: reduce` | `animationName = none`، والـ FAB يظهر عادي ✅ |
| **الحفاظ على التركيز** | `Tab` للـ FAB → scroll لتحت → التركيز انتقل إلى `<main id="main-content">` وليس `body` ✅ |
| Console | 0 تحذيرات/أخطاء ✅ |

**إصلاح ضياع التركيز (هذه الجولة):**
- الـ promo لم يعد يُزال بـ `@if` عند الاختفاء؛ بقيت إزالته فقط عند **الإغلاق الدائم** (زر «لا تعرض مرة أخرى»).
- الإخفاء الآن `visibility: hidden` + `inert` + `aria-hidden` + `pointer-events-none`، فالعنصر يظل في DOM لكنه خارج شجرة الوصول وخارج تسلسل التركيز.
- قبل تطبيق الإخفاء، لو كان التركيز داخل الـ promo ينتقل برمجيًا إلى `<main id="main-content">` (وهو `tabindex="-1"`).
- الدليل الخام (`focusRetention`):
```json
"beforeHide": { "isFab": true, "activeTag": "BUTTON", "activeInsidePromo": true },
"afterHide": {
  "promoInDom": true, "promoVisible": false, "promoInert": true,
  "activeTag": "MAIN", "activeId": "main-content",
  "activeIsBody": false, "activeInsidePromo": false
}
```

**ملاحظات سلوكية مقصودة:**
- على الموبايل الـ FAB زر واحد 48px؛ زر الإغلاق المباشر (×) بقي على `sm+` فقط، والإغلاق الدائم متاح داخل المودال (نقرة إضافية) — تغيير سلوك مقصود للحفاظ على هدف لمس واحد صغير.
- الظهور/الاختفاء لحظي (بدون transition) لضمان صفر تداخل عند القمة؛ الأنيميشن الوحيد هو ظهور 180ms ويُلغى مع `prefers-reduced-motion`.

### 4.3 تبويبات الديمو
- `End` من أول تبويب → `demo-tab-emr` ✅.
- `Tab` بعد آخر تبويب → يخرج من الـ tablist ✅.
- متسق على 375 / 390 / 414 / 768 / 1280.

### 4.4 NG0956
- dev mode (`ng serve`) + 3 تبديلات AR↔EN: **0 تحذيرات**، ولا تحذيرات console أخرى.
- `<html lang>` بقي `ar` بينما `div[lang][dir]` تغيّر ar/rtl ↔ en/ltr — مطابق لـ D8.

### 4.5 تداخل الـ FAB وهو ظاهر (AR + EN) — `docs/landing-stage2-fab-visible-overlaps.json`

الحالة المقاسة: scroll لتحت 1400 (أو 1624 على 768) ثم لفوق 400، بحيث الـ FAB ظاهر فعلًا. القياس بـ bounding-box intersection مع كل `a/button/input/select/textarea/[role=tab]` ظاهر داخل الـ viewport، مع استبعاد عناصر الـ promo نفسها.

| العرض | اللغة | scrollY | FAB | عناصر ظاهرة مفحوصة | × trial | × form | × submit | × أي عنصر ظاهر |
|---|---|---:|---|---:|---:|---:|---:|---|
| 375 | AR / EN | 1000 | 48×48 | 6 / 6 | 0 | 0 | 0 | **0 / 0** ✅ |
| 390 | AR / EN | 1000 | 48×48 | 7 / 6 | 0 | 0 | 0 | **0 / 0** ✅ |
| 414 | AR / EN | 1000 | 48×48 | 7 / 7 | 0 | 0 | 0 | **0 / 0** ✅ |
| 768 | AR | 1224 | 131×44 | 10 | 0 | 0 | 0 | **5785** ⚠️ |
| 768 | EN | 1224 | 108×44 | 10 | 0 | 0 | 0 | **4767** ⚠️ |

**⚠️ تداخل 768 (لم يُصلح — بانتظار قرار المالك):**
- AR: رابط كارت تخصص `a[href="/book?specialty=internal"]` («باطنة وجهاز هضمي… احجز الآن»):
  - الكارت: top=877، bottom=1082، left=24، right=251.
  - الـ FAB: top=951، bottom=995، left=75، right=206.5 → تقاطع **5785 px²** (44px ارتفاعًا × 131.5px عرضًا).
- EN: `a[href="/book?specialty=eyes"]` («Ophthalmology & Lasik… Book Now»):
  - الكارت: top=904، bottom=1085، left=24، right=251.
  - الـ FAB: top=951، bottom=995، left=29، right=137.3 → تقاطع **4767 px²** (44 × 108.3).
- النوع: رابط تنقل داخل كارت تخصص — **ليس** حقل إدخال ولا زر submit البحث.
- على 375/390/414: صفر مع كل العناصر الظاهرة في الـ viewport بالعربي والإنجليزي.

---

## 5. تدقيق الألوان (تعريف دقيق)

**التعريف المستخدم:** ألوان RGB فريدة **مرسومة فعليًا داخل `<app-landing>` فقط** من:
`color` لعنصر له نص مباشر + `background-color` + `border-*-color` حيث `border-width > 0`، مع تجاهل alpha و`transparent`.
(يشمل عناصر التبويبات المخفية في DOM؛ `visible` = عناصر لها client rects.)

| # | Hex | الاستخدام | مرات | visible |
|---:|---|---|---:|---:|
| 1 | `#FFFFFF` | bg + border (white/*) | 77 | 65 |
| 2 | `#F1F5F9` | text1 | 74 | 49 |
| 3 | `#94A3B8` | text3 | 64 | 56 |
| 4 | `#CBD5E1` | text2 | 41 | 30 |
| 5 | `#0D9488` | lp-teal (bg/border) | 37 | 34 |
| 6 | `#09152C` | lp-elevated | 35 | 17 |
| 7 | `#2DD4BF` | lp-teal-light | 19 | 16 |
| 8 | `#081122` | lp-surface | 18 | 17 |
| 9 | `#34D399` | emerald (success) | 7 | 3 |
| 10 | `#060D1A` | lp-bg | 6 | 6 |
| 11 | `#8B5CF6` | lp-purple | 4 | 1 |
| 12 | `#A78BFA` | lp-purple-light | 3 | 0 |
| 13 | `#FBBF24` | amber (warning) | 1 | 0 |

- **الإجمالي: 13 لونًا** (all-DOM) / **11 visible-only**.

**تغيير تعريف بقرار المالك (2026-12-08):** الحد المعتمد أصبح **≤ 12 لونًا غير دلالي**، مع **استثناء `emerald` (success) و`amber` (warning) بالاسم** من العدّ لأنهما لونا حالة دلاليان (success / warning) وليسا جزءًا من لوحة الهوية.
- بالتعريف الجديد: **13 إجمالي**، و**11 بعد الاستثناء** → ✅ داخل الحد.
- لم يُعدَّل أي كود أو قيمة لون لتحقيق الرقم؛ التغيير في التعريف فقط وبقرار صريح من المالك، والرقم الخام يبقى 13.
- **`white/*` ليست أرقامًا منفصلة في هذا التعريف:** كل `bg-white/10`, `border-white/[0.08]`, … تنهار إلى base واحد `#FFFFFF` (6 قيم alpha: 0.03/0.04/0.05/0.08/0.1/0.16). لو counted exact rgba strings تصبح 6 قيم منفصلة.
- **الفرق عن رقم 15 القديم:** الـ 15 كان بتعريف فضفاض (كل الـ DOM + text/background فقط) فكان يضم `#000000` من `<html>` و`#0A0F1E` من body/global bottom-nav. التعريف الدقيق أعلاه يعطي **13**، ولم يُعدّل الكود لخفض الرقم.
- **skip-link:** `focus:bg-teal-600` اتغيّر إلى `focus:bg-lp-teal`. تحقق فعلي: عند التركيز `backgroundColor = rgb(13, 148, 136)` = `#0D9488` ✅. لا وجود لـ `teal-600` داخل landing.
- **emerald/amber:** semantic مؤكد من الاستخدام:
  - emerald: «مؤكد ومفعل»، «مريض واحد قبلك» (نجاح/حالة جيدة).
  - amber: «جاهز للدخول» (انتظار/تحذير).
  - لم يتم دمجهما، بناءً على التعليمات.

---

## 6. Jest: baseline vs current

### Baseline — worktree منفصل على `7fab63e`
```
Test Suites: 8 failed, 3 passed, 11 total
Tests:       17 failed, 89 passed, 106 total
```

### Current — working tree بعد Stage 2
```
Test Suites: 8 failed, 3 passed, 11 total
Tests:       17 failed, 89 passed, 106 total
```

**النتيجة متطابقة تمامًا.** شغل الاندينج لم يضف أي فشل.

### لماذا 8 suites وليس 5؟
- **5 ملفات unit spec** هي التي تحتوي الـ 17 test الفاشل:
  1. `src/app/core/auth/role.guard.spec.ts`
  2. `src/app/core/auth/auth.guard.spec.ts`
  3. `src/app/core/validators/medical.validators.spec.ts`
  4. `src/app/features/clinical-visits/services/soap-form.service.spec.ts`
  5. `src/app/core/interceptors/api-response.interceptor.spec.ts`
- **3 ملفات e2e** (Playwright) يلتقطها Jest بالخطأ:
  `e2e/tests/appointments.spec.ts`, `e2e/tests/auth.spec.ts`, `e2e/tests/invoice.spec.ts`
  — تفشل بـ "Test suite failed to run" ولا تضيف tests.
- 5 + 3 = **8 suites**. الـ 17 tests الفاشلة كلها من الـ 5 unit files.
- **Tests الفاشلة بسبب شغل الاندينج: لا شيء (0).** لا توجد `*.spec.ts` داخل `features/landing`، والـ baseline مطابق.
- لم يتم إصلاح أي test خارج الاندينج.

---

## 7. الفجوات والمخاطر

1. **✅ تداخل الـ promo عند scroll=0 = صفر** على 375/390/414/768/1280: العنصر في DOM لكنه `visibility:hidden + inert`، فلا يغطي بصريًا ولا يستقبل تفاعلًا.
2. **⚠️ تداخل الـ FAB وهو ظاهر @768:** 5785 px² (AR) / 4767 px² (EN) مع رابط كارت تخصص (`/book?specialty=...`) — ليس حقلًا ولا زر submit. لم يُصلح بانتظار قرار المالك (ممكن حل بـ `bottom` أقل، أو إزاحة الكارت، أو قبول).
3. **✅ ضياع التركيز انتهى:** الإخفاء بـ `visibility + inert` بدل الإزالة من DOM، والتركيز ينتقل إلى `<main#main-content>` وليس `body` (مثبت في `focusRetention`).
4. **🟡 الإغلاق الدائم على الموبايل صار داخل المودال** (نقرة إضافية) لصالح FAB صغير بهدف لمس واحد. على `sm+` زر × كما كان.
5. **🔴 لا يوجد harness أصلي:** `s2-capture.mjs` غير موجود. البديل والـ artifacts في `docs/`، لكن غير مدمج في `e2e/`.
6. **✅ الألوان:** 13 إجمالي / 11 بعد استثناء emerald (success) و amber (warning) بالاسم — الحد الجديد ≤12 غير دلالي (قرار المالك)، بلا أي تعديل كود.
7. **🟡 Jest يلتقط `e2e/*.spec.ts`** — مشكلة إعداد قديمة (وليست من الاندينج)، تسبب 3 suites فاشلة إضافية.
8. **🟡 «Top Rated/أفضل»** ما زال في `hero.title2Prefix` — ادعاء غير موثق.
9. **🟡 صورة الهيرو خارجية** من `images.unsplash.com` وليست في assets.
10. **🟡 طول صفحة الموبايل 7813px** (لم يتغير).
11. **🟢 ازدواجية التوكنز:** `landing.tokens.scss` يعيد تعريف نفس قيم `tailwind.config.js`، و`#F1F5F9` hard-coded في SVG اللوجو.

---

## 8. الملفات والأدلة

```
docs/landing-stage2-status-report.md      ← هذا التقرير
docs/landing-stage2-measurements.json     ← قياس 375/390/414/768/1280 عند scroll=0
docs/landing-stage2-fab-a11y.json         ← FAB: aria/focus/reduced-motion/scroll-away/focus retention
docs/landing-stage2-fab-visible-overlaps.json ← FAB وهو ظاهر: تداخل AR/EN على 375/390/414/768
docs/landing-stage2-colors.json           ← تدقيق الألوان الخام
docs/landing-stage2-ng0956.json           ← نتيجة dev mode
docs/landing-stage2-metrics-probe.mjs     ← سكربت القياس البديل
docs/landing-stage2-fab-probe.mjs         ← سكربت فحص الـ FAB والوصول
docs/landing-stage2-fab-visible-overlap-probe.mjs ← سكربت تداخل الـ FAB الظاهر
docs/landing-stage2-color-audit.mjs       ← سكربت تدقيق الألوان
docs/landing-stage2-ng0956-probe.mjs      ← سكربت NG0956
docs/landing-stage2-fixcheck.mjs          ← التحقق من focus/bottom
```

---

## 9. الحكم النهائي

| معيار D9 | النتيجة |
|---|---|
| 0 تداخل promo × (trial / form / submit) على الموبايل — scroll=0 | ✅ 0/0/0 على 375/390/414 (promo في DOM لكن hidden+inert) |
| 0 تداخل promo × تاب EMR @768 — scroll=0 | ✅ 0 px² |
| FAB + scroll-away | ✅ يظهر بعد أول viewport، يختفي عند النزول |
| FAB وصول كيبورد + aria-label + تركيز ظاهر | ✅ |
| **الحفاظ على التركيز عند إخفاء الـ FAB** | ✅ إلى `<main#main-content>` — لا `body` |
| **تداخل الـ FAB وهو ظاهر — 375/390/414 (AR+EN)** | ✅ 0 مع كل العناصر الظاهرة |
| **تداخل الـ FAB وهو ظاهر — 768 (AR/EN)** | ⚠️ **5785 / 4767 px²** مع رابط كارت تخصص — بانتظار قرار |
| prefers-reduced-motion | ✅ `animation: none` |
| الارتفاعات 375/390/414/768/1280 | ✅ 7813/7661/7460/5995/4975 — مطابقة تمامًا |
| NG0956 = 0 | ✅ dev mode |
| End key focus | ✅ |
| ≤12 لونًا غير دلالي (قرار المالك: استثناء emerald/amber بالاسم) | ✅ 13 إجمالي / 11 بعد الاستثناء |
| 0 أخطاء build | ✅ (17 تحذير CommonJS فقط) |
| Jest | ✅ 89/17/106 — 8 suites (مطابق baseline) |
| ملفات خارج الاندينج في أي commit | ✅ 0 |

**الخلاصة:** معايير D9 المتفق عليها كلها ✅: صفر تداخل عند scroll=0، صفر مع حقول/أزرار البحث على الموبايل، صفر مع تاب EMR @768، الألوان داخل الحد الجديد، والبناء/الاختبارات بدون تغيير. إصلاح التركيز (هذه الجولة) ✅.

**البند المفتوح الوحيد داخل الاندينج:** الـ FAB **وهو ظاهر** @768 يتقاطع مع رابط كارت تخصص (5785 px² AR / 4767 px² EN). لم يُصلح تنفيذًا لطلب «بلّغ وما تصلحش قبل ما أقرر». المتبقي خارج المعايير: harness داخل `e2e/`، وزر إغلاق الموبايل داخل المودال.
