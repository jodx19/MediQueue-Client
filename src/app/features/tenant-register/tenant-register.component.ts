import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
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
    <div class="min-h-screen bg-mq-bg text-mq-text flex flex-col justify-between" dir="rtl">

      <!-- Topbar Header -->
      <header class="h-18 px-6 lg:px-12 py-4 flex items-center justify-between border-b border-mq-700/60 bg-mq-navy/80 backdrop-blur-xl sticky top-0 z-20">
        <a routerLink="/" class="flex items-center gap-3 group">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-mq-teal to-emerald-500 flex items-center justify-center text-white shadow-lg shadow-mq-teal/20">
            <lucide-icon name="activity" [size]="20"/>
          </div>
          <div>
            <span class="text-lg font-black tracking-tight text-white block">MediQueue</span>
            <span class="text-[10px] text-mq-teal-400 font-mono tracking-wider uppercase">SaaS Clinic Platform</span>
          </div>
        </a>

        <a routerLink="/" class="btn-ghost !text-xs !py-2 !px-4 flex items-center gap-2">
          <lucide-icon name="arrow-right" [size]="14"/>
          العودة للرئيسية
        </a>
      </header>

      <!-- Main Content -->
      <main class="flex-1 container mx-auto px-4 py-12 max-w-3xl">

        @if (registrationDone()) {
          <div class="border-gradient rounded-3xl p-8 sm:p-12 text-center shadow-2xl space-y-6">
            <div class="w-20 h-20 rounded-3xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto shadow-[0_0_40px_rgba(16,242,160,0.2)]">
              <lucide-icon name="check-circle" [size]="44"/>
            </div>

            <h1 class="text-3xl font-black text-white">🎉 تم إنشاء عيادتك الرقمية بنجاح!</h1>
            <p class="text-mq-s400 text-sm max-w-lg mx-auto">
              تم تجهيز بيئة العمل السحابية الخاصة بك مع كامل ميزات إدارة الطوابير، الكشوفات، والفواتير اللحظية.
            </p>

            <div class="p-4 rounded-2xl bg-mq-800/80 border border-mq-700 flex items-center justify-between gap-4 max-w-md mx-auto" dir="ltr">
              <div class="truncate text-mq-teal-300 font-mono text-sm font-semibold">
                {{ portalUrl() }}
              </div>
              <button (click)="copyUrl()" class="btn-ghost !py-1.5 !px-3 !text-xs text-mq-s300 hover:text-white flex items-center gap-1.5">
                <lucide-icon name="copy" [size]="14"/>
                نسخ
              </button>
            </div>

            <div class="pt-4 flex justify-center gap-4">
              <a [href]="portalUrl()" class="btn-primary !px-8 !py-3 text-sm font-bold flex items-center gap-2 shadow-lg shadow-mq-teal/30">
                <lucide-icon name="external-link" [size]="16"/>
                الدخول إلى لوحة التحكم
              </a>
            </div>
          </div>
        } @else {

          <div class="space-y-8">
            <!-- Header Text -->
            <div class="text-center space-y-2">
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-mq-teal/10 border border-mq-teal/30 text-mq-teal-400">
                <lucide-icon name="sparkles" [size]="12"/>
                ابدأ تجربتك المجانية لمدة 14 يوماً
              </span>
              <h1 class="text-3xl sm:text-4xl font-black text-white tracking-tight">
                سجّل عيادتك في دقائق
              </h1>
              <p class="text-mq-s400 text-sm">
                انضم إلى نخبة المراكز الطبية واستمتع بنظام EMR متكامل ذكي وفوري.
              </p>
            </div>

            <!-- Form Card -->
            <div class="border-gradient rounded-3xl p-6 sm:p-10 shadow-2xl">
              <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-8">

                <!-- 1. معلومات العيادة -->
                <div class="space-y-4">
                  <div class="flex items-center gap-2.5 pb-3 border-b border-mq-700">
                    <div class="w-7 h-7 rounded-lg bg-mq-teal/20 text-mq-teal-400 flex items-center justify-center font-bold text-xs">1</div>
                    <h2 class="text-base font-bold text-white">بيانات العيادة والنطاق</h2>
                  </div>

                  <div class="space-y-1.5">
                    <label class="mq-label">اسم العيادة أو المركز الطبي *</label>
                    <input type="text" formControlName="clinicName" class="mq-input"
                           placeholder="مثال: عيادة النور التخصصية">
                    <app-form-error [control]="form.controls.clinicName"></app-form-error>
                  </div>

                  <div class="space-y-1.5">
                    <label class="mq-label">الرابط المخصص للعيادة (Subdomain) *</label>
                    <div class="flex items-center rounded-xl overflow-hidden border border-mq-700 bg-mq-navy focus-within:border-mq-teal transition-colors" dir="ltr">
                      <input type="text" formControlName="subdomain"
                             class="flex-1 bg-transparent px-4 py-3 text-sm text-white placeholder-mq-s500 focus:outline-none font-mono"
                             placeholder="al-nour-clinic">
                      <span class="px-3.5 py-3 bg-mq-800 text-mq-s400 text-xs font-mono border-l border-mq-700 select-none">
                        .mediqueue.com
                      </span>
                    </div>

                    <div class="mt-1 text-xs flex items-center gap-2 font-medium">
                      @switch (subdomainStatus()) {
                        @case ('checking') {
                          <span class="text-blue-400 flex items-center gap-1.5">
                            <span class="w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></span>
                            جاري التحقق من توفر الرابط...
                          </span>
                        }
                        @case ('available') {
                          <span class="text-emerald-400 flex items-center gap-1">
                            <lucide-icon name="check" [size]="14"/>
                            الرابط متاح للاستخدام!
                          </span>
                        }
                        @case ('taken') {
                          <span class="text-rose-400 flex items-center gap-1">
                            <lucide-icon name="alert-circle" [size]="14"/>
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
                  <div class="flex items-center gap-2.5 pb-3 border-b border-mq-700">
                    <div class="w-7 h-7 rounded-lg bg-mq-teal/20 text-mq-teal-400 flex items-center justify-center font-bold text-xs">2</div>
                    <h2 class="text-base font-bold text-white">حساب مدير النظام (Admin)</h2>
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
                    <input type="email" formControlName="adminEmail" class="mq-input" dir="ltr"
                           placeholder="admin@al-nour.com">
                    <app-form-error [control]="form.controls.adminEmail"></app-form-error>
                  </div>

                  <div class="space-y-1.5">
                    <label class="mq-label">كلمة المرور *</label>
                    <input type="password" formControlName="adminPassword" class="mq-input" dir="ltr"
                           placeholder="••••••••">
                    <app-form-error [control]="form.controls.adminPassword"></app-form-error>
                    <p class="text-[11px] text-mq-s500">8 أحرف على الأقل، تتضمن حرفاً كبيراً ورقم.</p>
                  </div>
                </div>

                <!-- 3. اختيار الباقة -->
                <div class="space-y-4">
                  <div class="flex items-center gap-2.5 pb-3 border-b border-mq-700">
                    <div class="w-7 h-7 rounded-lg bg-mq-teal/20 text-mq-teal-400 flex items-center justify-center font-bold text-xs">3</div>
                    <h2 class="text-base font-bold text-white">اختر الباقة المناسبة لعيادتك</h2>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    @for (p of [
                      { id: 'Basic', name: 'الأساسية', desc: 'للعيادات الفردية', price: 'مجاني 14 يوم' },
                      { id: 'Pro', name: 'الاحترافية', desc: 'للمراكز متعددة الأطباء', price: 'الأكثر طلباً', popular: true },
                      { id: 'Enterprise', name: 'المؤسسات', desc: 'للمجمعات والمستشفيات', price: 'تخصيص كامل' }
                    ]; track p.id) {
                      <div (click)="form.controls.plan.setValue(p.id)"
                           [class]="form.controls.plan.value === p.id
                             ? 'border-mq-teal bg-mq-teal/10 shadow-[0_0_20px_rgba(13,148,136,0.15)] ring-1 ring-mq-teal'
                             : 'border-mq-700 bg-mq-navy hover:border-mq-600'"
                           class="p-4 rounded-2xl border cursor-pointer transition-all relative">
                        @if (p.popular) {
                          <span class="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full text-[9px] font-bold bg-gradient-to-r from-mq-teal to-neon-cyan text-black">
                            موصى بها
                          </span>
                        }
                        <p class="text-white font-bold text-sm">{{ p.name }}</p>
                        <p class="text-mq-s400 text-xs mt-1">{{ p.desc }}</p>
                        <p class="text-mq-teal-400 font-bold text-xs mt-3">{{ p.price }}</p>
                      </div>
                    }
                  </div>
                </div>

                <!-- Terms -->
                <div class="flex items-center gap-3 pt-2">
                  <input type="checkbox" formControlName="agreeToTerms" id="terms"
                         class="w-4 h-4 rounded bg-mq-navy border-mq-700 text-mq-teal focus:ring-mq-teal">
                  <label for="terms" class="text-xs text-mq-s300 cursor-pointer">
                    أوافق على <a href="#" class="text-mq-teal-400 hover:underline">شروط الخدمة</a> وسياسة الخصوصية الطبية.
                  </label>
                </div>

                <!-- Submit Button -->
                <div class="pt-4">
                  <button type="submit"
                          [disabled]="form.invalid || subdomainStatus() === 'taken' || isSaving()"
                          class="btn-primary w-full !py-3.5 text-base font-bold shadow-lg shadow-mq-teal/25 flex items-center justify-center gap-2">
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
      <footer class="py-6 border-t border-mq-700/50 text-center text-xs text-mq-s500">
        MediQueue Cloud EMR System &copy; 2026 &mdash; منصة إدارة العيادات والمراكز الطبية الذكية
      </footer>

    </div>
  `
})
export class TenantRegisterComponent implements OnInit {
  private fb = inject(FormBuilder)
  private tenantsClient = inject(TenantsClient)
  private router = inject(Router)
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
