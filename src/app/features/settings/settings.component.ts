import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { LucideAngularModule } from 'lucide-angular';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { NotificationService } from '../../core/services/notification.service';
import { SettingsService } from '../../core/services/settings.service';
import { ClinicSettingsDto, UpdateSettingsCommand, TenantDto, TenantUsageDto } from '../../core/api/mediqueue-api';
import { TenantsClient } from '../../core/api/mediqueue-api';
import { ApiErrorHandlerService } from '../../core/services/api-error-handler.service';
import { LoadingSkeletonComponent } from '../../shared/components/loading-skeleton/loading-skeleton.component';

type Tab = 'general' | 'hours' | 'notifications' | 'appearance' | 'subscription';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LucideAngularModule,
    LoadingSkeletonComponent,
  ],
  templateUrl: './settings.component.html',
})
export class SettingsComponent implements OnInit {
  private readonly settingsService     = inject(SettingsService);
  private readonly tenantsClient       = inject(TenantsClient);
  private readonly http                = inject(HttpClient);
  private readonly notificationService = inject(NotificationService);
  private readonly apiErrorHandler     = inject(ApiErrorHandlerService);
  private readonly fb                 = inject(FormBuilder);

  // ── View state ───────────────────────────────────────────────────────
  activeTab  = signal<Tab>('general');
  isLoading = signal(false);
  isSaving  = signal(false);
  isSubLoading = signal(false);
  current   = signal<ClinicSettingsDto | null>(null);
  tenantInfo = signal<TenantDto | null>(null);
  usageInfo  = signal<TenantUsageDto | null>(null);
  /** Which export is being prepared — '' when idle (set BEFORE the await). */
  exporting = signal<'' | 'patients' | 'appointments'>('');

  /**
   * Self-service CSV export: fetch as blob (raw file bytes, bypassing the
   * JSON envelope interceptor) and trigger the browser download.
   *
   * The anchor MUST be attached to the DOM and the object URL MUST survive
   * the click (revoked a moment later) — some browsers cancel the download
   * otherwise ("file not saved" bug).
   */
  async exportCsv(entity: 'patients' | 'appointments'): Promise<void> {
    this.exporting.set(entity);
    try {
      const blob = await firstValueFrom(
        this.http.get(`${environment.apiBaseUrl}/api/export/${entity}`, { responseType: 'blob' }));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${entity}-export-${new Date().toISOString().slice(0, 10)}.csv`;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      a.remove();
      // Give the browser time to start the download before releasing the URL.
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      this.notificationService.showSuccess(`تم تحميل ملف ${entity === 'patients' ? 'المرضى' : 'المواعيد'} (CSV).`);
    } catch (e) {
      this.apiErrorHandler.handle(e);
    } finally {
      this.exporting.set('');
    }
  }

  // Currency options for the selectors — centralised so both General and
  // Appearance tabs stay in sync without a separate source of truth.
  readonly currencies: ReadonlyArray<{ code: string; label: string }> = [
    { code: 'EGP', label: 'EGP — الجنيه المصري' },
    { code: 'USD', label: 'USD — الدولار الأمريكي' },
    { code: 'EUR', label: 'EUR — اليورو' },
    { code: 'SAR', label: 'SAR — الريال السعودي' },
    { code: 'AED', label: 'AED — الدرهم الإماراتي' },
  ];

  // Common Egypt-only timezone list. The server stores IANA / Windows IDs;
  // we expose the friendly subset the operators actually pick from.
  readonly timezones: ReadonlyArray<string> = [
    'Egypt Standard Time',
    'UTC',
    'Arabian Standard Time',
    'Israel Standard Time',
    'GMT Standard Time',
  ];

  // Approximate duration presets for the appearance slider. Stored on the
  // server as an int (minutes); the slider snaps to these discrete values.
  readonly durationSteps = [15, 30, 45, 60];

  // ── Reactive form (single source of truth mirroring the API) ────────
  // Every field here maps 1:1 to UpdateSettingsCommand properties. The
  // four tabs all read/write this same form so a Save in any tab persists
  // the entire settings document atomically via PUT /api/settings.
  form = this.fb.group({
    // General tab
    clinicName:    ['', [Validators.required, Validators.maxLength(200)]],
    clinicPhone:   ['', [Validators.required]],
    clinicEmail:   ['', [Validators.email]],
    clinicAddress: [''],
    // Working hours tab
    workStartTime:  ['08:00', [Validators.required, Validators.pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)]],
    workEndTime:    ['17:00', [Validators.required, Validators.pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)]],
    appointmentDurationMinutes: [30, [Validators.required, Validators.min(10), Validators.max(120)]],
    allowOnlineBooking:       [true],
    // Notifications tab (server-side toggles — no separate sms/email fields yet)
    requireDepositForBooking: [false],
    depositAmount: [0, [Validators.min(0)]],
    // Appearance tab
    currency: ['EGP', [Validators.required, Validators.maxLength(3)]],
    timeZone: ['Egypt Standard Time', [Validators.required]],
  });

  ngOnInit(): void {
    void this.load();
  }

  // ── Data ────────────────────────────────────────────────────────────
  async load() {
    this.isLoading.set(true);
    try {
      const [settings, tenant, usage] = await Promise.all([
        firstValueFrom(this.settingsService.getSettings()),
        firstValueFrom(this.tenantsClient.getMyTenant()).catch(err => {
          // Surface the real error instead of silently hiding the tab content.
          console.error('[Settings] getMyTenant failed:', err);
          return null;
        }),
        firstValueFrom(this.tenantsClient.getMyTenantUsage()).catch(err => {
          console.error('[Settings] getMyTenantUsage failed:', err);
          return null;
        })
      ]);
      this.usageInfo.set(usage);
      this.current.set(settings);
      this.tenantInfo.set(tenant);
      this.form.patchValue({
        clinicName:    settings.clinicName    ?? '',
        clinicPhone:   settings.clinicPhone   ?? '',
        clinicEmail:   settings.clinicEmail    ?? '',
        clinicAddress: settings.clinicAddress  ?? '',
        workStartTime: settings.workStartTime  ?? '08:00',
        workEndTime:   settings.workEndTime    ?? '17:00',
        appointmentDurationMinutes: settings.appointmentDurationMinutes ?? 30,
        allowOnlineBooking:       settings.allowOnlineBooking       ?? true,
        requireDepositForBooking: settings.requireDepositForBooking ?? false,
        depositAmount: settings.depositAmount ?? 0,
        currency: settings.currency ?? 'EGP',
        timeZone: settings.timeZone ?? 'Egypt Standard Time',
      });
    } catch (err) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isLoading.set(false);
    }
  }

  // ─── Subscription actions ────────────────────────────────────────────
  async changePlan(plan: number) {
    const t = this.tenantInfo();
    if (!t) return;
    const planName = plan === 1 ? 'Basic' : plan === 2 ? 'Pro' : 'Enterprise';
    if (!confirm(`تغيير الباقة إلى ${planName}؟ سيتم تطبيق الحدود الجديدة فورًا.`)) return;

    this.isSubLoading.set(true);
    try {
      await firstValueFrom(this.tenantsClient.changeMyPlan(plan));
      this.notificationService.success(`تم تغيير الباقة إلى ${planName} ✓`);
      this.load();
    } catch (err) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isSubLoading.set(false);
    }
  }

  async subscribe(months: number) {
    if (!confirm(`تفعيل اشتراك مدفوع لمدة ${months} شهر؟ سيخرج العيادة من فترة التجربة.`)) return;

    this.isSubLoading.set(true);
    try {
      // Preferred flow: hosted payment page. Amount is computed server-side;
      // the subscription is granted by the payment webhook after the charge.
      const session = await firstValueFrom(this.tenantsClient.createMySubscriptionCheckout(months));
      if (session?.checkoutUrl && !session.checkoutUrl.includes('stub=true')) {
        window.location.href = session.checkoutUrl;
        return;
      }

      // Dev fallback (stub gateway, no real provider configured): record the
      // subscription directly — same behaviour as before the checkout flow.
      await firstValueFrom(this.tenantsClient.subscribeMyTenant(months));
      this.notificationService.success(`تم تفعيل الاشتراك لمدة ${months} شهر ✓`);
      this.load();
    } catch (err) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isSubLoading.set(false);
    }
  }

  // ─── Template helpers ────────────────────────────────────────────────
  planValue(plan: any): number {
    const p = String(plan || '').toLowerCase();
    if (p.includes('enterprise') || p === '3') return 3;
    if (p.includes('pro') || p === '2') return 2;
    return 1;
  }

  planName(n: number): string {
    return n === 1 ? 'Basic' : n === 2 ? 'Pro' : 'Enterprise';
  }

  planPrice(n: number): string {
    return n === 1 ? 'مجاني (تجريبي)' : n === 2 ? '299 ج.م/شهر' : '999 ج.م/شهر';
  }

  planDescription(n: number): string {
    return n === 1 ? 'للعيادات الصغيرة - 1 دكتور، 100 مريض' :
           n === 2 ? 'للعيادات المتوسطة - 5 دكاترة، 500 مريض' :
           'للشركات - غير محدود + ميزات متقدمة';
  }

  planLimits(n: number): { doctors: number; patients: number; appointments: number } {
    if (n === 1) return { doctors: 1, patients: 100, appointments: 200 };
    if (n === 2) return { doctors: 5, patients: 500, appointments: 1000 };
    return { doctors: 2147483647, patients: 2147483647, appointments: 2147483647 };
  }

  /** Human display for a plan limit: ∞ for unlimited (int.MaxValue). */
  limitText(plan: number, key: 'doctors' | 'patients' | 'appointments'): string {
    const v = this.planLimits(plan)[key];
    return v >= 2147483647 ? '∞' : String(v);
  }

  planBadgeClass(plan: any): string {
    const p = this.planValue(plan);
    if (p === 3) return 'bg-ds-st-part-bg text-ds-st-part-ink border border-ds-st-part-ink/20';
    if (p === 2) return 'bg-ds-primary-tint text-ds-primary border border-ds-primary/20';
    return 'bg-ds-sunken text-ds-ink-2 border border-ds-line';
  }

  async save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notificationService.warning('يرجى مراجعة وتصحيح الحقول المحددة قبل الحفظ.');
      return;
    }

    this.isSaving.set(true);
    try {
      const v = this.form.getRawValue();
      const payload = new UpdateSettingsCommand({
        clinicName:    v.clinicName!,
        clinicPhone:   v.clinicPhone!,
        clinicEmail:   v.clinicEmail ?? '',
        clinicAddress: v.clinicAddress ?? '',
        workStartTime: v.workStartTime!,
        workEndTime:   v.workEndTime!,
        appointmentDurationMinutes: v.appointmentDurationMinutes!,
        currency:      v.currency!,
        timeZone:      v.timeZone!,
        allowOnlineBooking:       v.allowOnlineBooking ?? true,
        requireDepositForBooking: v.requireDepositForBooking ?? false,
        depositAmount: v.depositAmount ?? 0,
      });

      const updated = await firstValueFrom(this.settingsService.updateSettings(payload));
      this.current.set(updated);
      this.notificationService.success('تم حفظ الإعدادات بنجاح ✓');
    } catch (err) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isSaving.set(false);
    }
  }
}
