# MediQueue Client — Multi-Tenant EMR & Clinic Management Frontend

![Angular 18](https://img.shields.io/badge/Angular-18.2-DD0031?logo=angular&logoColor=white)
![TypeScript 5.5](https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS 3.4](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)
![SignalR 10](https://img.shields.io/badge/SignalR-10.0-512BD4?logo=dotnet&logoColor=white)
![Vercel Ready](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)

The **MediQueue Client** is a standalone, signal-driven Angular 18 Single-Page Application (SPA) powering **MediQueue** — a multi-tenant SaaS Clinic Management and Electronic Medical Record (EMR) platform. It consumes the [MediQueue-Server](https://github.com/jodx19/MediQueue-Server) REST API via a typed NSwag OpenAPI client and receives live clinic events over SignalR WebSockets.

The interface is Arabic-first (`dir="rtl"`, Cairo typography) across the clinical and operational workspaces, with a scoped bilingual (`AR` RTL / `EN` LTR) public landing experience.

---

## Table of Contents

1. [Application Surfaces](#application-surfaces)
2. [Architecture & Core Design](#architecture--core-design)
3. [Feature Modules](#feature-modules)
   - [Public Bilingual Landing Page](#1-public-bilingual-landing-page)
   - [Authentication & Multi-Tenant Onboarding](#2-authentication--multi-tenant-onboarding)
   - [Executive Clinic Dashboard](#3-executive-clinic-dashboard)
   - [Patient Directory & Longitudinal EMR Profile](#4-patient-directory--longitudinal-emr-profile)
   - [Doctors & Working Shift Schedules](#5-doctors--working-shift-schedules)
   - [Appointment Scheduling & Triage Lifecycle](#6-appointment-scheduling--triage-lifecycle)
   - [Doctor Queue & 9-Tab Clinical Visit EMR](#7-doctor-queue--9-tab-clinical-visit-emr)
   - [Billing, Invoicing & Revenue Analytics](#8-billing-invoicing--revenue-analytics)
   - [Operational & Financial Reports](#9-operational--financial-reports)
   - [Clinic Settings, SaaS Subscription & CSV Self-Export](#10-clinic-settings-saas-subscription--csv-self-export)
   - [Security & Operational Audit Logs](#11-security--operational-audit-logs)
   - [Platform SuperAdmin & Staff Console](#12-platform-superadmin--staff-console)
   - [Patient Self-Service Portal](#13-patient-self-service-portal)
   - [Real-Time SignalR Engine & Notification Center](#14-real-time-signalr-engine--notification-center)
   - [Shared UI System, Command Palette & Utilities](#15-shared-ui-system-command-palette--utilities)
4. [Complete Route & RBAC Matrix](#complete-route--rbac-matrix)
5. [HTTP Interceptor Pipeline & Multi-Tenancy](#http-interceptor-pipeline--multi-tenancy)
6. [Project Structure](#project-structure)
7. [Getting Started & Configuration](#getting-started--configuration)
8. [Scripts & OpenAPI Client Regeneration](#scripts--openapi-client-regeneration)
9. [Testing](#testing)
10. [Deployment (Vercel & Security Headers)](#deployment-vercel--security-headers)
11. [Author](#author)

---

## Application Surfaces

| Surface | Shell Component | Target Audience | Primary Capabilities |
|---|---|---|---|
| **Public & Onboarding** | Standalone public routes | Prospective clinics & patients | Bilingual `AR`/`EN` Landing Page, public appointment booking (`/book`), clinic SaaS provisioning (`/register-clinic`), patient self-registration (`/register`), email verification |
| **Clinic & Platform Workspace** | `ShellComponent` | `Admin`, `Doctor`, `Receptionist`, `SuperAdmin` | Dashboard KPIs, patient registry, doctor queue, 9-tab SOAP EMR, appointments, invoicing, PDF/Excel reports, audit logs, settings, SuperAdmin analytics, `Ctrl+K` command palette, live SignalR bell |
| **Patient Self-Service Portal** | `PatientShellComponent` | `Patient` | Personal portal (`/my-portal`), appointment tracking, visit records & prescriptions, invoices & online checkout |

---

## Architecture & Core Design

- **100% Standalone & Lazy-Loaded:** No `NgModule` boilerplate. Application bootstrapping lives in [`src/app/app.config.ts`](src/app/app.config.ts) (`provideZoneChangeDetection({ eventCoalescing: true })`, `provideRouter`, `provideAnimationsAsync`, `provideHttpClient(withInterceptors(...))`), and every route in [`src/app/app.routes.ts`](src/app/app.routes.ts) uses dynamic `loadComponent` code splitting.
- **Signal-First State Management:** Reactive state built with Angular `signal`, `computed`, and `effect` across `AuthService`, `TenantService`, `SignalRService`, `SettingsService`, and feature views.
- **Generated OpenAPI Client (NSwag):** [`src/app/core/api/mediqueue-api.ts`](src/app/core/api/mediqueue-api.ts) provides strongly typed DTOs, enums, and 15 injectable API clients (`AuthClient`, `PatientsClient`, `DoctorsClient`, `AppointmentsClient`, `ClinicalVisitsClient`, `InvoicesClient`, `DashboardClient`, `AuditLogsClient`, `DrugInteractionsClient`, `ReportsClient`, `TenantsClient`, `SettingsClient`, `UsersClient`, `NotificationsClient`, `AttachmentsClient`).
- **Scoped Design Tokens & RTL Support:** Global Tailwind custom tokens (`mq-*`) and landing-scoped design tokens (`lp-*` in `landing.tokens.scss` and `landing.shared.scss`) paired with `[attr.dir]` and `[attr.lang]` isolation on the landing root so language switching never mutates global EMR layout direction.
- **Curated Iconography:** Unified Lucide vector icons registered via `LucideAngularModule.pick(icons)` and lazy-loaded heavy libraries (`xlsx`, `jspdf`, `jspdf-autotable`) loaded on demand during export.

---

## Feature Modules

### 1. Public Bilingual Landing Page
**Path:** `src/app/features/landing/` | **Route:** `/`

- **Bilingual Copy & Scoped Directionality:** Single source of truth in `data/landing.copy.ts` supporting instant Arabic (`rtl`) and English (`ltr`) switching without page reload.
- **Modular UI Primitives:** Six reusable building blocks under `ui/` (`lp-section`, `lp-section-header`, `lp-card`, `lp-button`, `lp-eyebrow`, `lp-icon-tile`).
- **Nine Structured Sections (`sections/`):**
  1. **Navbar (`navbar.component`)**: Sticky glass header, language switcher, clinic login link, and focus-trapped mobile navigation drawer (`role="dialog"`).
  2. **Hero & Search Panel (`hero-section`, `search-panel`)**: Department/specialty, Egypt governorate/city, and doctor/clinic search deep-linking into `/book`, plus a clinic onboarding CTA.
  3. **Trust Badges (`trust-badges`)**: Highlights direct free patient booking, RBAC access control, real-time queue tracking, and ICD-10 EMR with drug-interaction checking.
  4. **Interactive 3-Tab Walkthrough (`demo-section`)**: Interactive preview switching between `demo-patient-panel` (confirmed ticket view), `demo-queue-panel` (live clinic queue), and `demo-emr-panel` (doctor SOAP note & e-prescription).
  5. **Medical Specialties Grid (`specialties`)**: 8 core medical departments routed directly to booking.
  6. **For Clinics B2B Banner (`for-clinics`)**: Showcases direct booking, tenant data isolation, RBAC & audit trail, and links to `/register-clinic`.
  7. **Clinic Plans (`pricing`)**: 3-tier comparison (`Basic`, recommended `Pro`, `Enterprise`).
  8. **FAQ Accordion (`faq`)**: 6 accessible collapsible Q&A items (`aria-expanded`).
  9. **Mobile App Promo FAB & Modal (`app-promo`) + 4-Column Footer (`footer`)**: Scroll-aware floating button (`48×48` compact FAB below `xl`, expanded pill on `xl+`) hidden cleanly via `visibility` + `inert` to preserve keyboard focus, backed by an email waitlist modal.

---

### 2. Authentication & Multi-Tenant Onboarding
**Paths:** `src/app/features/auth/`, `src/app/features/tenant-register/`

- **Staff & Admin Login (`/auth/login`)**: Email/password sign-in via `AuthClient.login`, JWT claim decoding (`TenantId`, `Subdomain`, `DoctorId`, `PatientId`, `Role`), and role-aware post-login routing.
- **Patient Login (`/auth/patient-login`)**: Dedicated portal login flow for patients.
- **Password Recovery (`/auth/forgot-password`, `/auth/reset-password`)**: Rate-limited reset request and token-validated password reset forms.
- **Email Verification (`/verify-email`)**: Public confirmation handler reached from registration emails.
- **Clinic SaaS Provisioning (`/register-clinic`)**: Public multi-tenant onboarding flow (`TenantsClient`) with live subdomain availability checking and clinic administrator provisioning.
- **Persistent Session Management (`AuthService`)**: Stores `UserSession` (`mq_session`), triggers server-side refresh-token revocation on `logout()`, and tracks SuperAdmin support impersonation state (`mq_impersonator_backup`).

---

### 3. Executive Clinic Dashboard
**Path:** `src/app/features/dashboard/` | **Route:** `/dashboard` (`Admin`)

- **Real-Time Clinic KPIs**: Powered by `DashboardClient.stats()` with animated metric cards and EGP currency formatting (`CurrencyEgpPipe`).
- **Month-to-Date Revenue Chart**: Daily revenue bars loaded via `DashboardClient.revenueReport()`.
- **SignalR Reactive Updates**: Listens to `SignalRService.onInvoicePaid()` inside an Angular `effect()` to automatically refresh KPI totals and revenue bars whenever an invoice is paid.
- **Today's Appointments Overview**: Interactive table of the day's scheduled visits via `AppointmentsClient`.

---

### 4. Patient Directory & Longitudinal EMR Profile
**Path:** `src/app/features/patients/` | **Routes:** `/patients`, `/patients/register`, `/patients/:id`

- **Searchable Patient Registry (`/patients`)**: Paginated directory (`PatientsClient`) with MRN formatting (`MrnPipe`) and quick navigation.
- **Patient Registration (`/patients/register`)**: Staff intake form validated by custom medical validators (`src/app/core/validators/medical.validators.ts`).
- **5-Tab Longitudinal Medical Profile (`/patients/:id`)**:
  - **Overview**: Demographics, contact details, gender, and blood type (`A+` through `O-`).
  - **Medical Alerts**: Interactive management of structured **Allergies** (`Mild`–`Severe` severity levels + reactions) and **Chronic Conditions** (with optional ICD-10 codes).
  - **Visits History**: Expandable summaries of past clinical encounters.
  - **Appointments History**: Chronological patient appointment log.
  - **Medical Files & Attachments**: Upload via `FileUploadComponent` (`AttachmentService`) and secure 10-minute signed-URL downloads via `AttachmentsListComponent` (role-restricted deletion for `Admin` / `Receptionist`).

---

### 5. Doctors & Working Shift Schedules
**Path:** `src/app/features/doctors/` | **Routes:** `/doctors`, `/doctors/:id`

- **Specialist Directory (`/doctors`)**: Paginated physician list (`DoctorsClient`) displaying Arabic labels for all 21 `MedicalSpecialty` categories (`GeneralPractice` through `InternalMedicine`).
- **Doctor Detail & Schedule (`/doctors/:id`)**: Profile metadata, specialty details, consultation fee, and working-shift configuration.

---

### 6. Appointment Scheduling & Triage Lifecycle
**Path:** `src/app/features/appointments/` | **Routes:** `/appointments`, `/appointments/book`, `/appointments/:id`

- **Appointment List (`/appointments`)**: Clinic-wide appointment table with filtering and pagination.
- **Staff Booking (`/appointments/book`)**: Patient lookup, doctor & date selection, and live slot booking (`AppointmentsClient`).
- **Appointment Detail & Status Transitions (`/appointments/:id`)**: Full workflow controls to confirm, check in, start visit (transitioning to clinical encounter), reschedule, mark no-show, or cancel with reason tracking.

---

### 7. Doctor Queue & 9-Tab Clinical Visit EMR
**Path:** `src/app/features/clinical-visits/` | **Routes:** `/my-queue`, `/clinical-visits`, `/clinical-visits/:id`

- **Live Waiting Queue (`/my-queue`)**: Dedicated queue screen for `Doctor` accounts showing waiting/checked-in patients for immediate consultation start.
- **Clinical Visits Log (`/clinical-visits`)**: Filterable list of historical and active encounters (`Doctor`, `Admin`).
- **9-Tab Visit Workspace (`/clinical-visits/:id`)**: Protected against accidental navigation loss by `unsavedChangesGuard`, and automatically locked read-only when a visit is `Completed` or `Finalized`:
  1. **SOAP Notes (`soap`)**: Reactive Subjective / Objective / Assessment / Plan documentation via `SoapFormService` with snapshot dirty tracking and autosave status feedback.
  2. **Vital Signs (`vitals`)**: Structured capture for Blood Pressure (`mmHg`), Heart Rate (`bpm`), Temperature (`°C`), Weight (`kg`), and Oxygen Saturation (`SpO2 %`).
  3. **Diagnoses (`diagnoses`)**: `DiagnosesTabComponent` for ICD-10 coded primary/secondary diagnoses.
  4. **Digital Prescriptions & Drug-Interaction Guard (`prescriptions`)**: `PrescriptionsTabComponent` featuring an automated pre-prescription drug-interaction check modal displaying severity badges, conflicting pairs (`drug1 + drug2`), clinical guidance, and explicit cancel-or-override confirmation.
  5. **Lab Requests (`labs`)**: `LabRequestsTabComponent` for ordering and tracking laboratory panels.
  6. **Imaging Requests (`imaging`)**: `ImagingRequestsTabComponent` for radiology/imaging orders.
  7. **Procedures (`procedures`)**: `ProceduresTabComponent` for documented clinical procedures.
  8. **Referrals (`referrals`)**: `ReferralsTabComponent` for specialist referrals.
  9. **Visit History (`history`)**: Timeline context of the patient's encounter history.

---

### 8. Billing, Invoicing & Revenue Analytics
**Path:** `src/app/features/invoices/` | **Routes:** `/invoices`, `/invoices/create`, `/invoices/:id`, `/invoices/revenue`

- **Invoice List (`/invoices`)**: Paginated billing overview tracking statuses (`Draft`, `Sent`, `Paid`, `Partial`, `Overdue`, `Cancelled`) via `InvoiceStatusPipe`.
- **Create Invoice (`/invoices/create`)**: Multi-item invoice builder.
- **Invoice Detail (`/invoices/:id`)**: Line-item breakdown, draft discount application (`ApplyDiscountCommand`), multi-method payment recording (Cash, Card, Bank Transfer, Medical Insurance), invoice cancellation, and online checkout session initiation (`InvoicesClient`).
- **Revenue Analytics (`/invoices/revenue`)**: Admin-only financial breakdown view (`RevenueReportComponent`).

---

### 9. Operational & Financial Reports
**Path:** `src/app/features/reports/` | **Route:** `/reports` (`Admin`, `Doctor`)

- **Interactive Analytics**: Date-range filtering paired with Chart.js visualizations backed by `DashboardClient.stats()` and `DashboardClient.revenueReport()`.
- **Client-Side Document Export (`ExportService`)**: Dynamically loads `jspdf` + `jspdf-autotable` for landscape branded PDF tables and `xlsx` (`SheetJS`) for auto-column-sized Excel spreadsheets.

---

### 10. Clinic Settings, SaaS Subscription & CSV Self-Export
**Path:** `src/app/features/settings/` | **Route:** `/settings` (`Admin`)

A 5-tab atomic reactive configuration form persisted via `SettingsService` (`PUT /api/settings`):
- **General (`general`)**: Clinic name, phone, email, and physical address.
- **Working Hours (`hours`)**: Start/end times, discrete appointment duration presets (`15`, `30`, `45`, `60` minutes), and online booking toggle.
- **Notifications & Deposits (`notifications`)**: Deposit requirement and booking deposit amount configuration.
- **Appearance & Locale (`appearance`)**: Clinic currency selector (`EGP`, `USD`, `EUR`, `SAR`, `AED`) and timezone selector (`Egypt Standard Time`, `UTC`, `Arabian Standard Time`, etc.).
- **SaaS Subscription & Data Export (`subscription`)**: Live clinic plan badge and quota meters (`TenantUsageDto`) alongside raw-blob **CSV Export** downloads for `/api/export/patients` and `/api/export/appointments`.

---

### 11. Security & Operational Audit Logs
**Path:** `src/app/features/audit/` | **Route:** `/audit-logs` (`Admin`)

- **Audit Trail Viewer**: Paginated (`50` entries/page) activity table displaying actor email, role, action, target entity, success/error status, and `impersonatorEmail` (when performed during SuperAdmin support access), filterable by date range and entity name.

---

### 12. Platform SuperAdmin & Staff Console
**Path:** `src/app/features/super-admin/` | **Routes:** `/super-admin`, `/super-admin/tenants` (`SuperAdmin` / `superAdminGuard`)

- **Platform Analytics (`platform` tab)**: Global SaaS KPIs (`TenantsClient.getPlatformAnalytics()`), plan distribution breakdown, and live vs. stub integration telemetry (Payments, Email, SMS).
- **Staff Administration (`staff` tab)**: Clinic/platform user directory (`UsersApiService`), role assignment (`Admin`, `Doctor`, `Receptionist`), account creation modal, and activation/deactivation.
- **Tenant Lifecycle Management (`tenants` tab)**: `TenantListComponent` for inspecting registered clinics, suspending/activating tenants, managing plans, and starting audited **Support Impersonation** sessions (`mq_impersonator_backup`).

---

### 13. Patient Self-Service Portal
**Path:** `src/app/features/patient-portal/` | **Routes:** `/book`, `/register`, `/my-portal`, `/my-appointments`, `/my-records`, `/my-invoices`

- **Public Appointment Booking (`/book`)**: Unauthenticated slot discovery and booking flow (also accepts specialty/city prefill from the Landing Page search panel).
- **Patient Self-Registration (`/register`)**: Public patient onboarding flow.
- **Patient Dashboard (`/my-portal`)**: Personalized overview inside `PatientShellComponent`.
- **My Appointments (`/my-appointments`)**: Upcoming and past visits with status tracking.
- **My Medical Records (`/my-records`)**: Patient-accessible visit summaries, prescriptions, and downloadable attachments.
- **My Invoices (`/my-invoices`)**: Balance statements and hosted payment checkout trigger.

---

### 14. Real-Time SignalR Engine & Notification Center
**Paths:** [`src/app/core/services/signalr.service.ts`](src/app/core/services/signalr.service.ts), `src/app/shared/components/notification-bell/`

- **Transport & Resilience**: Connects over WebSockets (`HttpTransportType.WebSockets`) to `environment.signalrHubUrl` (`/hubs/clinic`) using JWT `accessTokenFactory` and automatic reconnect backoff (`0s`, `2s`, `5s`, `10s`, `30s`).
- **Automatic Role Group Enrollment**: Invokes `JoinDoctorGroup`, `JoinPatientGroup`, or `JoinAdminGroup` on initial connect and reconnect.
- **Handled Server Events**:
  - `AppointmentBooked`
  - `VisitStarted`
  - `InvoicePaid` (triggers dashboard stats & revenue chart reload)
  - `NotifySlotUpdated`
  - `NotifyPrescriptionReady`
  - `NotifyAppointmentConfirmed`
  - `NotifyAppointmentCancelled`
  - `NotifyAppointmentRescheduled`
- **Persistent Notification Bell**: Stores up to the 20 latest notifications in `localStorage` (`mediqueue_notifications`) with unread count tracking and toast popups (`NotificationService`).

---

### 15. Shared UI System, Command Palette & Utilities
**Path:** `src/app/shared/`

- **Command Palette (`CmdKComponent`)**: Global `Ctrl+K` / `Cmd+K` Arabic+English fuzzy launcher providing instant keyboard navigation across 14 workspace routes (`↑↓`, `↵`, `Esc`).
- **Reusable UI Components**: `InteractiveTableComponent`, `PaginationComponent`, `LoadingSkeletonComponent`, `EmptyStateComponent`, `BadgeComponent`, `ToastComponent`, `PageHeaderComponent`, `FormErrorComponent`, `FileUploadComponent`, `AttachmentsListComponent`, `ForbiddenComponent`, plus dedicated `/not-found` and `/server-error` views.
- **Directives**:
  - `HasRoleDirective`: Conditional template rendering by user role.
  - `ScrollRevealDirective`: Viewport intersection reveal animations for landing sections.
- **Pipes**: `CurrencyEgpPipe`, `InvoiceStatusPipe`, `MrnPipe`, `FileSizePipe`.
- **Services & Models**: `ApiErrorHandlerService`, `NotificationService`, `ToastService`, `PushNotificationService`, `AttachmentService`, `ExportService`, `UsersApiService`.

---

## Complete Route & RBAC Matrix

All routes are defined in [`src/app/app.routes.ts`](src/app/app.routes.ts):

| Path | Area / Component | Guards | Allowed Roles |
|---|---|---|---|
| `/` | `LandingComponent` | Public | Anonymous |
| `/book` | `BookAppointmentComponent` | Public | Anonymous |
| `/register` | `PatientSelfRegisterComponent` | Public | Anonymous |
| `/register-clinic` | `TenantRegisterComponent` | Public | Anonymous |
| `/verify-email` | `VerifyEmailComponent` | Public | Anonymous |
| `/auth/login` | `LoginComponent` | Public | Anonymous |
| `/auth/patient-login` | `PatientLoginComponent` | Public | Anonymous |
| `/auth/forgot-password` | `ForgotPasswordComponent` | Public | Anonymous |
| `/auth/reset-password` | `ResetPasswordComponent` | Public | Anonymous |
| `/my-portal` | `PatientDashboardComponent` | `authGuard`, `roleGuard` | `Patient` |
| `/my-appointments` | `MyAppointmentsComponent` | `authGuard`, `roleGuard` | `Patient` |
| `/my-records` | `MyRecordsComponent` | `authGuard`, `roleGuard` | `Patient` |
| `/my-invoices` | `MyInvoicesComponent` | `authGuard`, `roleGuard` | `Patient` |
| `/dashboard` | `DashboardComponent` | `authGuard`, `roleGuard` | `Admin` |
| `/patients`, `/patients/register` | `PatientListComponent`, `PatientRegisterComponent` | `authGuard`, `roleGuard` | `Admin`, `Receptionist` |
| `/patients/:id` | `PatientDetailComponent` | `authGuard`, `roleGuard` | `Admin`, `Receptionist`, `Doctor` |
| `/doctors`, `/doctors/:id` | `DoctorListComponent`, `DoctorDetailComponent` | `authGuard`, `roleGuard` | `Admin`, `Receptionist` |
| `/appointments`, `/appointments/book`, `/appointments/:id` | Appointment management & booking | `authGuard`, `roleGuard` | `Admin`, `Receptionist` |
| `/my-queue` | `MyQueueComponent` | `authGuard`, `roleGuard` | `Doctor` |
| `/clinical-visits` | `VisitListComponent` | `authGuard`, `roleGuard` | `Doctor`, `Admin` |
| `/clinical-visits/:id` | `VisitDetailComponent` | `authGuard`, `roleGuard`, `unsavedChangesGuard` | `Doctor`, `Admin` |
| `/invoices`, `/invoices/create`, `/invoices/:id` | Invoice list, creation & payments | `authGuard`, `roleGuard` | `Admin`, `Receptionist` |
| `/invoices/revenue` | `RevenueReportComponent` | `authGuard`, `roleGuard` | `Admin` |
| `/reports` | `ReportsComponent` | `authGuard`, `roleGuard` | `Admin`, `Doctor` |
| `/settings` | `SettingsComponent` | `authGuard`, `roleGuard` | `Admin` |
| `/audit-logs` | `AuditLogComponent` | `authGuard`, `roleGuard` | `Admin` |
| `/super-admin`, `/super-admin/tenants` | `SuperAdminComponent`, `TenantListComponent` | `authGuard`, `roleGuard`, `superAdminGuard` | `SuperAdmin` |
| `/not-found`, `/server-error` | `NotFoundComponent`, `ServerErrorComponent` | Public | All |

---

## HTTP Interceptor Pipeline & Multi-Tenancy

Registered in [`src/app/app.config.ts`](src/app/app.config.ts) in strict execution order:

| Order | Interceptor | Responsibility |
|---|---|---|
| 1 | `authInterceptor` | Attaches the `Authorization: Bearer <token>` header from the active session |
| 2 | `tenantInterceptor` | Attaches `X-Tenant-Id` and `X-Subdomain` on `/api/` calls when `TenantService` has resolved clinic context |
| 3 | `refreshTokenInterceptor` | Proactively refreshes tokens within 2 minutes of expiry and queues concurrent requests during `401` refresh cycles (`/api/auth/refresh-token`), logging out cleanly on failure |
| 4 | `apiResponseInterceptor` | Asynchronously unwraps the backend `ApiResponse<T>` envelope (for both raw JSON and NSwag `Blob` responses) or throws structured `ApiError` |
| 5 | `errorInterceptor` | Translates HTTP status codes (`0`, `401`, `402` quota exceeded, `403`, `404`, `422`, `429`, `5xx`) into Arabic user notifications and safe error redirects |

`TenantService` (`src/app/core/services/tenant.service.ts`) tracks the active `TenantInfo` (`tenantId`, `subdomain`, `clinicName`, `plan`), treats `localhost` / `127.0.0.1` as local dev context, parses subdomains on multi-level custom hosts, and synchronizes authoritative `TenantId` and `Subdomain` claims directly from decoded JWTs upon login.

---

## Project Structure

```text
MediQueue-Client/
├── e2e/                             Playwright config, auth helper & E2E specs (auth, appointments, invoice)
├── docs/                            Landing verification & color/accessibility reports
├── public/                          Static public assets
├── src/
│   ├── environments/                environment.ts (dev) & environment.prod.ts (production)
│   └── app/
│       ├── core/
│       │   ├── api/                 NSwag generated typed client (mediqueue-api.ts)
│       │   ├── auth/                AuthService, auth/logged-in/role/super-admin guards
│       │   ├── guards/              unsavedChangesGuard
│       │   ├── interceptors/        auth -> tenant -> refreshToken -> apiResponse -> error
│       │   ├── models/              ApiResponse, UserSession & domain UI models
│       │   ├── services/            SignalR, Tenant, Settings, Attachment, Export, Toast, Notifications
│       │   ├── utils/               Invoice status helpers
│       │   └── validators/          Medical form validators
│       ├── features/
│       │   ├── appointments/        Clinic appointment list, booking & triage details
│       │   ├── audit/               Admin audit log viewer
│       │   ├── auth/                Login, patient login, forgot/reset password, email verification
│       │   ├── clinical-visits/     Doctor queue & 9-tab SOAP/EMR workspace
│       │   ├── dashboard/           Executive clinic KPIs & live revenue dashboard
│       │   ├── doctors/             Doctor directory & schedules
│       │   ├── errors/              NotFound & ServerError views
│       │   ├── invoices/            Invoicing, payments & revenue analytics
│       │   ├── landing/             Bilingual AR/EN Stage-2 landing page (9 sections + 6 lp-* UI primitives)
│       │   ├── patient-portal/      Public /book & /register + authenticated patient dashboard/records/invoices
│       │   ├── patients/            Patient directory, registration & 5-tab longitudinal chart
│       │   ├── reports/             Chart.js analytics + jsPDF & Excel (xlsx) export
│       │   ├── settings/            5-tab atomic clinic config, SaaS quota & CSV self-export
│       │   ├── super-admin/         Platform analytics, staff provisioning & tenant lifecycle management
│       │   └── tenant-register/     Public SaaS clinic provisioning
│       ├── layout/
│       │   ├── shell/               Authenticated staff sidebar/topbar shell + CmdK + NotificationBell
│       │   └── patient-shell/       Authenticated patient portal shell
│       └── shared/                  Animations, directives, pipes & reusable UI components
├── angular.json                     Angular CLI workspace & budget configuration
├── jest.config.ts                   Jest + jest-preset-angular unit test configuration
├── nswag.json                       NSwag OpenAPI -> TypeScript Angular client codegen config
├── tailwind.config.js               Tailwind theme extensions (mq-* & lp-* tokens, Cairo font)
└── vercel.json                      SPA rewrite & strict security/CSP HTTP headers
```

---

## Getting Started & Configuration

### Prerequisites

- **Node.js 18+** and **npm**
- A running instance of **[MediQueue-Server](https://github.com/jodx19/MediQueue-Server)** (default local API: `http://localhost:5000`)

### Installation & Local Development

```bash
git clone https://github.com/jodx19/MediQueue-Client.git
cd MediQueue-Client
npm install
npm start
```

The Angular development server runs at `http://localhost:4200`.

### Environment Files

- [`src/environments/environment.ts`](src/environments/environment.ts) (Development defaults):
  - `apiBaseUrl`: `'http://localhost:5000'`
  - `signalrHubUrl`: `'http://localhost:5000/hubs/clinic'`
  - `superAdminEmail`: `'admin@mediqueue.local'`
  - `defaultClinicId`: `'00000000-0000-0000-0000-000000000100'`
- [`src/environments/environment.prod.ts`](src/environments/environment.prod.ts) (Production defaults):
  - `apiBaseUrl`: `'https://mediqueue-api.runasp.net'`
  - `signalrHubUrl`: `'https://mediqueue-api.runasp.net/hubs/clinic'`

---

## Scripts & OpenAPI Client Regeneration

| Command | Purpose |
|---|---|
| `npm start` | Launch Angular dev server (`ng serve --open`) on `http://localhost:4200` |
| `npm run build` | Compile production Angular bundle (`dist/mediqueue-client`) |
| `npm run watch` | Incremental development build watcher |
| `npm test` | Run Karma/Jasmine test runner (`ng test`) |
| `npm run test:ci` | Run Jest unit test suite with coverage (`jest --coverage --ci`) |
| `npm run test:watch` | Run Jest in watch mode |
| `npm run e2e` | Run Playwright end-to-end test suite |
| `npm run e2e:ui` | Open Playwright interactive UI runner |
| `npm run generate:api` | Regenerate `src/app/core/api/mediqueue-api.ts` from `swagger.json` using NSwag (`nswag.json`) |

---

## Testing

- **Unit Tests (`jest.config.ts`)**: Powered by Jest + `jest-preset-angular` (`jsdom`), collecting coverage across `src/app/core/**/*.ts` and `src/app/shared/**/*.ts` (excluding generated `src/app/core/api/**`).
- **End-to-End Tests (`e2e/playwright.config.ts`)**: Playwright suite covering core user journeys in `e2e/tests/`:
  - `auth.spec.ts`
  - `appointments.spec.ts`
  - `invoice.spec.ts`

---

## Deployment (Vercel & Security Headers)

[`vercel.json`](vercel.json) configures single-page application routing and hardened HTTP response headers:

- **SPA Rewrite**: Routes all paths (`/(.*)`) to `/index.html`.
- **Static Asset Caching**: Immutable 1-year `Cache-Control` on `/assets/(.*)`.
- **Security Headers**:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `X-XSS-Protection: 1; mode=block`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - Strict `Content-Security-Policy` (`default-src 'self'`, `connect-src 'self' https://mediqueue-api.runasp.net wss://mediqueue-api.runasp.net`, `object-src 'none'`, `frame-ancestors 'none'`).

---

## Author

**Mahmoud El Safi** — Built as an ITI Graduation Project.

Backend repository: [jodx19/MediQueue-Server](https://github.com/jodx19/MediQueue-Server)
