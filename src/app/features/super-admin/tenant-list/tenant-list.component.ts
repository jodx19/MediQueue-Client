import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { firstValueFrom } from 'rxjs';
import { TenantsClient, TenantDto } from '../../../core/api/mediqueue-api';
import { NotificationService } from '../../../core/services/notification.service';
import { ApiErrorHandlerService } from '../../../core/services/api-error-handler.service';
import { AuthService } from '../../../core/auth/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-tenant-list',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="space-y-6" dir="rtl">
      <!-- Page Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-semibold text-ds-ink tracking-tight">إدارة العيادات المشتركة</h2>
          <p class="text-ds-mute text-sm mt-1"><bdi class="tabular-nums">{{ tenants().length }}</bdi> عيادة مسجلة على المنصة</p>
        </div>
        <div class="flex items-center gap-2">
          <div class="relative">
            <lucide-icon name="search" class="absolute right-3 top-1/2 -translate-y-1/2 text-ds-subtle pointer-events-none" [size]="15"/>
            <input type="text" [(ngModel)]="searchQuery" (ngModelChange)="filterTenants()"
                   placeholder="بحث بالاسم أو الرابط..."
                   class="mq-input !pr-10 !w-56 text-sm" />
          </div>
          <button (click)="loadTenants()" class="btn-ghost !py-2 !px-3 flex items-center gap-2 text-xs">
            <lucide-icon name="refresh-cw" [size]="14" [class.animate-spin]="isLoading()"/>
          </button>
        </div>
      </div>

      <!-- Stats Row -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="mq-card p-4 border-s-4 border-ds-st-done-ink">
          <p class="text-ds-mute text-xs mb-1">العيادات النشطة</p>
          <p class="text-2xl font-semibold text-ds-st-done-ink tabular-nums"><bdi>{{ activeCount() }}</bdi></p>
        </div>
        <div class="mq-card p-4 border-s-4 border-ds-st-wait-ink">
          <p class="text-ds-mute text-xs mb-1">عيادات تجريبية</p>
          <p class="text-2xl font-semibold text-ds-st-wait-ink tabular-nums"><bdi>{{ trialCount() }}</bdi></p>
        </div>
        <div class="mq-card p-4 border-s-4 border-ds-st-late-ink">
          <p class="text-ds-mute text-xs mb-1">موقوفة</p>
          <p class="text-2xl font-semibold text-ds-st-late-ink tabular-nums"><bdi>{{ suspendedCount() }}</bdi></p>
        </div>
      </div>

      <!-- Loading Skeleton -->
      @if (isLoading()) {
        <div class="space-y-2">
          @for (i of [1,2,3,4]; track i) {
            <div class="h-16 rounded-xl bg-ds-sunken animate-pulse"></div>
          }
        </div>
      }

      <!-- Empty State -->
      @else if (filtered().length === 0) {
        <div class="mq-card py-16 text-center">
          <lucide-icon name="building-2" class="text-ds-subtle mx-auto mb-3" [size]="40"/>
          <p class="text-ds-ink font-semibold">لا توجد عيادات مطابقة</p>
          <p class="text-ds-mute text-sm mt-1">{{ searchQuery ? 'جرب كلمات بحث مختلفة' : 'لم يتم تسجيل أي عيادة بعد' }}</p>
        </div>
      }

      <!-- Table -->
      @else {
        <div class="mq-table-wrapper overflow-x-auto">
          <table class="mq-table w-full">
            <thead>
              <tr>
                <th class="mq-th text-right whitespace-nowrap">العيادة</th>
                <th class="mq-th text-right hidden md:table-cell whitespace-nowrap">الرابط</th>
                <th class="mq-th text-right hidden lg:table-cell whitespace-nowrap">المدير</th>
                <th class="mq-th text-right whitespace-nowrap">الباقة</th>
                <th class="mq-th text-right whitespace-nowrap">الحالة</th>
                <th class="mq-th text-right hidden lg:table-cell whitespace-nowrap">الاشتراك</th>
                <th class="mq-th text-right min-w-[270px] whitespace-nowrap">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              @for (tenant of filtered(); track tenant.id!) {
                <tr class="mq-tr">
                  <!-- Name -->
                  <td class="mq-td">
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-9 rounded-xl bg-ds-primary-tint text-ds-primary border border-ds-primary/20
                                  flex items-center justify-center font-semibold text-sm flex-shrink-0">
                        {{ (tenant.name || 'C')[0].toUpperCase() }}
                      </div>
                      <div>
                        <p class="text-ds-ink font-semibold text-sm">{{ tenant.name }}</p>
                        <p class="text-ds-mute text-[11px] font-mono tabular-nums"><bdi>{{ tenant.createdAt | date:'mediumDate' }}</bdi></p>
                      </div>
                    </div>
                  </td>

                  <!-- Subdomain -->
                  <td class="mq-td hidden md:table-cell">
                    <a [href]="'https://' + tenant.subdomain + '.mediqueue.com'" target="_blank"
                       class="text-ds-primary hover:underline text-xs font-mono flex items-center gap-1" dir="ltr">
                       {{ tenant.subdomain }}.mediqueue.com
                      <lucide-icon name="external-link" [size]="11"/>
                    </a>
                  </td>

                  <!-- Admin Email -->
                  <td class="mq-td hidden lg:table-cell text-ds-ink-2 text-xs">{{ tenant.adminEmail }}</td>

                  <!-- Plan Badge -->
                  <td class="mq-td">
                    <span [class]="planBadge(tenant.plan)" class="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold">
                      {{ tenant.plan }}
                    </span>
                  </td>

                  <!-- Status -->
                  <td class="mq-td">
                    @if (tenant.isActive) {
                      <span class="badge-success text-[11px]">نشط</span>
                    } @else {
                      <span class="badge-danger text-[11px]">موقوف</span>
                    }
                  </td>

                  <!-- Subscription -->
                  <td class="mq-td hidden lg:table-cell text-xs">
                    @if (tenant.subscriptionEndsAt) {
                      <span class="text-ds-st-done-ink tabular-nums">اشتراك حتى: <bdi>{{ tenant.subscriptionEndsAt | date:'shortDate' }}</bdi></span>
                    } @else {
                      <span class="text-ds-st-wait-ink tabular-nums">تجريبي حتى: <bdi>{{ tenant.trialEndsAt | date:'shortDate' }}</bdi></span>
                    }
                  </td>

                  <!-- Actions -->
                  <td class="mq-td min-w-[270px] whitespace-nowrap">
                    <div class="flex items-center gap-2 whitespace-nowrap flex-shrink-0">
                      @if (tenant.isActive) {
                        <button (click)="impersonateTenant(tenant)"
                                class="btn-secondary !py-1.5 !px-3 !text-xs inline-flex items-center gap-1.5 whitespace-nowrap flex-shrink-0"
                                title="الدخول لمساحة عمل هذه العيادة كمدير (جلسة دعم)">
                          <lucide-icon name="log-in" [size]="12"/>
                          دخول كإدارة
                        </button>
                        <button (click)="suspendTenant(tenant.id!)"
                                class="btn-danger !py-1.5 !px-3 !text-xs inline-flex items-center gap-1.5 whitespace-nowrap flex-shrink-0">
                          <lucide-icon name="circle-pause" [size]="12"/>
                          إيقاف
                        </button>
                      } @else {
                        <button (click)="activateTenant(tenant.id!)"
                                class="btn-secondary !py-1.5 !px-3 !text-xs inline-flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 !border-ds-st-done-ink/30 !text-ds-st-done-ink hover:!bg-ds-st-done-bg">
                          <lucide-icon name="circle-play" [size]="12"/>
                          تفعيل
                        </button>
                      }
                      <!-- IRREVERSIBLE: deletes the tenant and every row of its data.
                           Guarded by a double confirm requiring the exact subdomain. -->
                      <button (click)="deleteTenant(tenant)"
                              class="btn-ghost !py-1.5 !px-2 !text-xs !text-ds-st-late-ink hover:!bg-ds-st-late-bg whitespace-nowrap flex-shrink-0"
                              title="حذف نهائي — يمسح كل بيانات العيادة نهائيًا">
                        <lucide-icon name="trash-2" [size]="13"/>
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `
})
export class TenantListComponent implements OnInit {
  private tenantsClient = inject(TenantsClient);
  private notificationService = inject(NotificationService);
  private apiErrorHandler = inject(ApiErrorHandlerService);
  private auth = inject(AuthService);
  private router = inject(Router);

  tenants = signal<TenantDto[]>([]);
  isLoading = signal(true);
  searchQuery = '';
  filteredTenants = signal<TenantDto[]>([]);

  filtered = computed(() => this.filteredTenants().length > 0 || this.searchQuery
    ? this.filteredTenants()
    : this.tenants());

  activeCount = computed(() => this.tenants().filter(t => t.isActive && !t.trialEndsAt).length);
  trialCount = computed(() => this.tenants().filter(t => t.trialEndsAt).length);
  suspendedCount = computed(() => this.tenants().filter(t => !t.isActive).length);

  ngOnInit() {
    this.loadTenants();
  }

  async loadTenants() {
    this.isLoading.set(true);
    try {
      const response = await firstValueFrom(this.tenantsClient.tenants());
      this.tenants.set(response || []);
      this.filteredTenants.set(response || []);
    } catch (err) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isLoading.set(false);
    }
  }

  filterTenants() {
    if (!this.searchQuery.trim()) {
      this.filteredTenants.set(this.tenants());
      return;
    }
    const q = this.searchQuery.toLowerCase();
    this.filteredTenants.set(
      this.tenants().filter(t =>
        t.name?.toLowerCase().includes(q) ||
        t.subdomain?.toLowerCase().includes(q) ||
        t.adminEmail?.toLowerCase().includes(q)
      )
    );
  }

  planBadge(plan: any): string {
    const p = String(plan || '').toLowerCase();
    if (p.includes('3') || p.toLowerCase() === 'enterprise') return 'bg-ds-st-part-bg text-ds-st-part-ink border border-ds-st-part-ink/20';
    if (p.includes('2') || p.toLowerCase() === 'pro') return 'bg-ds-primary-tint text-ds-primary border border-ds-primary/20';
    return 'bg-ds-sunken text-ds-ink-2 border border-ds-line';
  }

  async suspendTenant(id: string) {
    if (!confirm('هل أنت متأكد من إيقاف هذه العيادة؟')) return;

    try {
      await firstValueFrom(this.tenantsClient.suspend(id));
      this.notificationService.success('تم إيقاف العيادة بنجاح');
      this.loadTenants();
    } catch (err) {
      this.apiErrorHandler.handle(err);
    }
  }

  async activateTenant(id: string) {
    if (!confirm('هل أنت متأكد من تفعيل هذه العيادة؟')) return;

    try {
      await firstValueFrom(this.tenantsClient.activate(id));
      this.notificationService.success('تم تفعيل العيادة بنجاح ✓');
      this.loadTenants();
    } catch (err) {
      this.apiErrorHandler.handle(err);
    }
  }

  /**
   * IRREVERSIBLE: hard-deletes the tenant and ALL of its data (staff,
   * patients, EMRs, invoices). Double confirm — the second prompt must
   * receive the tenant's exact subdomain.
   */
  async deleteTenant(tenant: TenantDto) {
    if (!confirm(`⚠️ حذف نهائي لـ "${tenant.name}"؟\nسيتم مسح كل بيانات العيادة نهائيًا: الأطباء، المرضى، المواعيد، السجلات الطبية، الفواتير.`)) return;

    const confirmText = prompt(
      `هذا الإجراء لا يمكن التراجع عنه.\nاكتب دومين العيادة (${tenant.subdomain}) للتأكيد:`);
    if (confirmText === null) return;
    if (confirmText.trim().toLowerCase() !== tenant.subdomain?.toLowerCase()) {
      this.notificationService.error('التأكيد غير مطابق للدومين — لم يتم الحذف.');
      return;
    }

    try {
      await firstValueFrom(this.tenantsClient.deleteTenant(tenant.id!, confirmText.trim()));
      this.notificationService.success(`تم حذف ${tenant.name} وكل بياناته نهائيًا.`);
      this.loadTenants();
    } catch (err) {
      this.apiErrorHandler.handle(err);
    }
  }

  /**
   * Support impersonation: open a short-lived session inside the tenant's
   * admin workspace. The SuperAdmin session is backed up and restored on exit.
   */
  async impersonateTenant(tenant: TenantDto) {
    if (!confirm(`الدخول لحساب "${tenant.name}" بصلاحيات إدارته؟\nجلسة دعم مؤقتة (ساعة) — سيتم تسجيل دخولك في السجل.`)) return;

    try {
      const result = await firstValueFrom(this.tenantsClient.impersonateTenant(tenant.id!));
      await this.auth.beginImpersonation(result);
      this.notificationService.success(`دخلت كإدارة ${tenant.name} — للخروج اضغط "إنهاء الجلسة"`);
      this.router.navigate(['/dashboard']);
    } catch (err) {
      this.apiErrorHandler.handle(err);
    }
  }
}
