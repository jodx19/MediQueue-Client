import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { firstValueFrom } from 'rxjs';
import { TenantsClient, CheckSubdomainResponse, TenantPlan, ProvisionTenantCommand } from '../../core/api/mediqueue-api';
import { NotificationService } from '../../core/services/notification.service';
import { ApiErrorHandlerService } from '../../core/services/api-error-handler.service';
import { FormErrorComponent } from '../../shared/components/form-error/form-error.component';

@Component({
  selector: 'app-tenant-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, LucideAngularModule, FormErrorComponent],
  template: `
    <div class="min-h-screen bg-ds-canvas text-ds-ink flex flex-col justify-between" dir="rtl">

      <!-- Topbar Header (White Surface #FFFFFF) -->
      <header class="h-16 px-5 lg:px-12 flex items-center justify-between border-b border-ds-line bg-ds-surface sticky top-0 z-20">
        <a routerLink="/" class="flex items-center gap-3 group">
          <div class="w-9 h-9 rounded-xl bg-ds-primary flex items-center justify-center text-white">
            <lucide-icon name="activity" [size]="18"/>
          </div>
          <div>
            <span class="text-base font-semibold tracking-tight text-ds-ink block leading-none">MediQueue</span>
            <span class="text-[11px] text-ds-ink-3 font-medium block mt-1">نظام إدارة العيادات</span>
          </div>
        </a>

        <a routerLink="/" class="btn-ghost !text-xs !py-2 !px-3.5 flex items-center gap-1.5">
          <lucide-icon name="arrow-right" [size]="14"/>
          العودة للرئيسية
        </a>
      </header>

      <!-- Main Content -->
      <main class="flex-1 container mx-auto px-4 py-10 max-w-3xl">

        @if (registrationDone()) {
          <div class="bg-ds-surface border border-ds-line rounded-2xl p-8 sm:p-10 text-center shadow-lp-dark-20-50 space-y-5">
            <div class="w-16 h-16 rounded-2xl bg-ds-st-done-bg border border-ds-st-done-ink/20 text-ds-st-done-ink flex items-center justify-center mx-auto">
              <lucide-icon name="circle-check" [size]="36"/>
            </div>

            <h1 class="text-2xl font-semibold text-ds-ink">تم إنشاء عيادتك الرقمية بنجاح!</h1>
            <p class="text-ds-ink-2 text-sm max-w-lg mx-auto">
              تم تجهيز بيئة العمل السحابية الخاصة بك مع كامل ميزات إدارة الطوابير، الكشوفات، والفواتير اللحظية.
            </p>

            <div class="p-4 rounded-xl bg-ds-canvas border border-ds-line flex items-center justify-between gap-4 max-w-md mx-auto" dir="ltr">
              <div class="truncate text-ds-primary font-mono text-sm font-semibold">
                <bdi>{{ portalUrl() }}</bdi>
              </div>
              <button (click)="copyUrl()" class="btn-ghost !py-1.5 !px-3 !text-xs flex items-center gap-1.5">
                <lucide-icon name="copy" [size]="14"/>
                نسخ
              </button>
            </div>

            <div class="pt-3 flex justify-center gap-4">
              <a [href]="portalUrl()" class="btn-primary !px-8 !py-3 text-sm font-semibold flex items-center gap-2">
                <lucide-icon name="external-link" [size]="16"/>
                الدخول إلى لوحة التحكم
              </a>
            </div>
          </div>
        } @else {

          <div class="space-y-7">
            <!-- Header Text -->
            <div class="text-center space-y-2">
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-ds-primary-tint border border-ds-primary/20 text-ds-primary">
                <lucide-icon name="sparkles" [size]="12"/>
                ابدأ تجربة مجانية <bdi class="tabular-nums">14</bdi> يوماً — دون بطاقة بنكية
              </span>
              <h1 class="text-2xl sm:text-3xl font-semibold text-ds-ink tracking-tight">
                سجّل عيادتك في دقائق
              </h1>
              <p class="text-ds-ink-3 text-sm">
                بيئة عمل معزولة لعيادتك تجمع الحجز المباشر والطابور الحي والملف الطبي EMR.
              </p>
            </div>

            <!-- Form Card -->
            <div class="bg-ds-surface border border-ds-line rounded-2xl p-6 sm:p-8 shadow-lp-dark-20-50">
              <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-7">

                <!-- 1. معلومات العيادة -->
                <div class="space-y-4">
                  <div class="flex items-center gap-2.5 pb-3 border-b border-ds-line">
                    <div class="w-7 h-7 rounded-lg bg-ds-primary-tint text-ds-primary flex items-center justify-center font-semibold text-xs tabular-nums">1</div>
                    <h2 class="text-base font-semibold text-ds-ink">بيانات العيادة والنطاق</h2>
                  </div>

                  <div class="space-y-1.5">
                    <label class="mq-label">اسم العيادة أو المركز الطبي *</label>
                    <input type="text" formControlName="clinicName" class="mq-input"
                           placeholder="مثال: عيادة النور التخصصية">
                    <app-form-error [control]="form.controls.clinicName"></app-form-error>
                  </div>

                  <div class="space-y-1.5">
                    <label class="mq-label">الرابط المخصص للعيادة (Subdomain) *</label>
                    <div class="flex items-center rounded-xl overflow-hidden border border-ds-line-strong bg-ds-surface focus-within:border-ds-primary transition-colors" dir="ltr">
                      <input type="text" formControlName="subdomain"
                             class="flex-1 bg-transparent px-4 py-2.5 text-sm text-ds-ink placeholder-ds-ink-4 focus:outline-none font-mono"
                             placeholder="al-nour-clinic">
                      <span class="px-3.5 py-2.5 bg-ds-sunken text-ds-ink-2 text-xs font-mono border-l border-ds-line select-none">
                        .mediqueue.com
                      </span>
                    </div>

                    <div class="mt-1 text-xs flex items-center gap-2 font-medium">
                      @switch (subdomainStatus()) {
                        @case ('checking') {
                          <span class="text-ds-st-sched-ink flex items-center gap-1.5">
                            <span class="w-3 h-3 border-2 border-ds-st-sched-ink border-t-transparent rounded-full animate-spin"></span>
                            جاري التحقق من توفر الرابط...
                          </span>
                        }
                        @case ('available') {
                          <span class="text-ds-st-done-ink flex items-center gap-1">
                            <lucide-icon name="check" [size]="14"/>
                            الرابط متاح للاستخدام!
                          </span>
                        }
                        @case ('taken') {
                          <span class="text-ds-st-late-ink flex items-center gap-1">
                            <lucide-icon name="circle-alert" [size]="14"/>
                            هذا الرابط محجوز، يرجى اختيار اسم آخر.
                          </span>
                        }
                      }
                    </div>
                    <app-form-error [control]="form.controls.subdomain"></app-form-error>
                  </div>
                </div>

                <!-- 2. بيانات المدير المسؤول -->
                <div class="space-y-4">
                  <div class="flex items-center gap-2.5 pb-3 border-b border-ds-line">
                    <div class="w-7 h-7 rounded-lg bg-ds-primary-tint text-ds-primary flex items-center justify-center font-semibold text-xs tabular-nums">2</div>
                    <h2 class="text-base font-semibold text-ds-ink">حساب مدير النظام (Admin)</h2>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div class="space-y-1.5">
                      <label class="mq-label">الاسم الأول *</label>
                      <input type="text" formControlName="adminFirstName" class="mq-input" placeholder="د. أحمد">
                      <app-form-error [control]="form.controls.adminFirstName"></app-form-error>
                    </div>
                    <div class="space-y-1.5">
                      <label class="mq-label">اسم العائلة *</label>
                      <input type="text" formControlName="adminLastName" class="mq-input" placeholder="المهدي">
                      <app-form-error [control]="form.controls.adminLastName"></app-form-error>
                    </div>
                  </div>

                  <div class="space-y-1.5">
                    <label class="mq-label">البريد الإلكتروني المهني *</label>
                    <input type="email" formControlName="adminEmail" class="mq-input text-left" dir="ltr"
                           placeholder="admin@al-nour.com">
                    <app-form-error [control]="form.controls.adminEmail"></app-form-error>
                  </div>

                  <div class="space-y-1.5">
                    <label class="mq-label">كلمة المرور *</label>
                    <input type="password" formControlName="adminPassword" class="mq-input text-left" dir="ltr"
                           placeholder="••••••••">
                    <app-form-error [control]="form.controls.adminPassword"></app-form-error>
                    <p class="text-[11px] text-ds-ink-3">8 أحرف على الأقل، تتضمن حرفاً كبيراً ورقماً.</p>
                  </div>
                </div>

                <!-- 3. اختيار الباقة -->
                <div class="space-y-4">
                  <div class="flex items-center gap-2.5 pb-3 border-b border-ds-line">
                    <div class="w-7 h-7 rounded-lg bg-ds-primary-tint text-ds-primary flex items-center justify-center font-semibold text-xs tabular-nums">3</div>
                    <h2 class="text-base font-semibold text-ds-ink">اختر الباقة المناسبة لعيادتك</h2>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    @for (p of [
                      { id: 'Basic', name: 'الأساسية (Basic)', desc: 'للعيادات الفردية' },
                      { id: 'Pro', name: 'الاحترافية (Pro)', desc: 'للمراكز متعددة الأطباء', popular: true },
                      { id: 'Enterprise', name: 'المؤسسات', desc: 'للمجمعات والمستشفيات' }
                    ]; track p.id) {
                      <div (click)="form.controls.plan.setValue(p.id)"
                           [class]="form.controls.plan.value === p.id
                             ? 'border-ds-primary bg-ds-primary-tint/60 ring-1 ring-ds-primary'
                             : 'border-ds-line bg-ds-canvas hover:border-ds-line-strong'"
                           class="p-4 rounded-xl border cursor-pointer transition-colors relative">
                        @if (p.popular) {
                          <span class="absolute -top-2.5 right-3 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-ds-primary text-white">
                            موصى بها
                          </span>
                        }
                        <p class="text-ds-ink font-semibold text-sm">{{ p.name }}</p>
                        <p class="text-ds-ink-3 text-xs mt-1">{{ p.desc }}</p>
                      </div>
                    }
                  </div>
                </div>

                <!-- Terms -->
                <div class="flex items-center gap-3 pt-1">
                  <input type="checkbox" formControlName="agreeToTerms" id="terms"
                         class="w-4 h-4 rounded bg-ds-surface border-ds-line-strong text-ds-primary focus:ring-ds-primary">
                  <label for="terms" class="text-xs text-ds-ink-2 cursor-pointer">
                    أوافق على <a href="#" class="text-ds-primary hover:underline font-medium">شروط الخدمة</a> وسياسة الخصوصية الطبية.
                  </label>
                </div>

                <!-- Submit Button -->
                <div class="pt-2">
                  <button type="submit"
                          [disabled]="form.invalid || subdomainStatus() === 'taken' || isSaving()"
                          class="btn-primary w-full !py-3.5 text-sm font-semibold">
                    @if (isSaving()) {
                      <span class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                      <span>جاري تهيئة العيادة وقاعدة البيانات...</span>
                    } @else {
                      <lucide-icon name="rocket" [size]="18"/>
                      <span>تأكيد التسجيل وبدء الاستخدام</span>
                    }
                  </button>
                </div>

              </form>
            </div>
          </div>
        }

      </main>

      <!-- Footer -->
      <footer class="py-5 border-t border-ds-line bg-ds-surface text-center text-xs text-ds-ink-3">
        MediQueue Cloud EMR System &copy; 2026 &mdash; منظومة إدارة العيادات والمراكز الطبية
      </footer>

    </div>
  `
})
export class TenantRegisterComponent implements OnInit {
  private fb = inject(FormBuilder)
  private tenantsClient = inject(TenantsClient)
  private router = inject(Router)
  private route = inject(ActivatedRoute)
  private notificationService = inject(NotificationService)
  private apiErrorHandler = inject(ApiErrorHandlerService)

  // State
  isSaving = signal(false)
  subdomainStatus = signal<'idle' | 'checking' | 'available' | 'taken'>('idle')
  registrationDone = signal(false)
  portalUrl = signal('')

  form = this.fb.nonNullable.group({
    clinicName: ['', [Validators.required, Validators.maxLength(200)]],
    subdomain: ['', [
      Validators.required,
      Validators.minLength(4),
      Validators.maxLength(50),
      Validators.pattern(/^[a-z0-9][a-z0-9-]{2,48}[a-z0-9]$/)
    ]],
    adminEmail: ['', [Validators.required, Validators.email]],
    adminPassword: ['', [
      Validators.required,
      Validators.minLength(8),
      Validators.pattern(/[A-Z]/),
      Validators.pattern(/[0-9]/)
    ]],
    adminFirstName: ['', Validators.required],
    adminLastName: ['', Validators.required],
    plan: ['Pro'],
    agreeToTerms: [false, Validators.requiredTrue]
  })

  ngOnInit() {
    const planParam = (this.route.snapshot.queryParamMap.get('plan') || '').toLowerCase();
    if (planParam === 'basic') this.form.controls.plan.setValue('Basic');
    else if (planParam === 'enterprise') this.form.controls.plan.setValue('Enterprise');
    else if (planParam === 'pro') this.form.controls.plan.setValue('Pro');

    this.form.controls.subdomain.valueChanges
      .subscribe(async (v: string | null) => {
        if (!v || v.length < 4) {
          this.subdomainStatus.set('idle')
          return
        }
        this.subdomainStatus.set('checking')
        try {
          const result = await firstValueFrom(this.tenantsClient.available(v))
          this.subdomainStatus.set(
            result.available ? 'available' : 'taken'
          )
        } catch {
          this.subdomainStatus.set('idle')
        }
      })

    // Auto-suggest subdomain from clinic name
    this.form.controls.clinicName.valueChanges
      .subscribe((name: string | null) => {
        if (name && !this.form.controls.subdomain.dirty) {
          const suggested = name
            .toLowerCase()
            .replace(/[^a-z0-9\u0600-\u06FF]/g, '-')
            .replace(/[\u0600-\u06FF]/g, '')
            .replace(/-+/g, '-')
            .replace(/^-|-$/g, '')
            .substring(0, 50)

          if (suggested) {
            this.form.controls.subdomain.setValue(suggested, { emitEvent: true })
          }
        }
      })
  }

  copyUrl() {
    if (this.portalUrl()) {
      navigator.clipboard.writeText(this.portalUrl());
      this.notificationService.success('تم نسخ الرابط إلى الحافظة');
    }
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid ||
      this.subdomainStatus() === 'taken') {
      this.form.markAllAsTouched()
      return
    }

    this.isSaving.set(true)
    try {
      const v = this.form.getRawValue()
      const planMap: Record<string, TenantPlan> = {
        Basic: TenantPlan._1,
        Pro: TenantPlan._2,
        Enterprise: TenantPlan._3
      }
      const result = await firstValueFrom(
        this.tenantsClient.provision({
          clinicName: v.clinicName!,
          subdomain: v.subdomain!,
          adminEmail: v.adminEmail!,
          adminPassword: v.adminPassword!,
          adminFirstName: v.adminFirstName!,
          adminLastName: v.adminLastName!,
          plan: planMap[v.plan!] ?? TenantPlan._2
        } as ProvisionTenantCommand)
      )

      this.portalUrl.set(result.portalUrl!)
      this.registrationDone.set(true)
      this.notificationService.success('تم تسجيل العيادة بنجاح!');

    } catch (err) {
      this.apiErrorHandler.handle(err)
    } finally {
      this.isSaving.set(false)
    }
  }
}
