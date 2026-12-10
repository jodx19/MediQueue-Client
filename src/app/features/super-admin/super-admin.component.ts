import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { AuthClient, RegisterCommand, TenantsClient, PlatformAnalyticsDto, IntegrationStatusDto } from '../../core/api/mediqueue-api';
import { UsersApiService } from '../../core/services/users-api.service';
import { ApiErrorHandlerService } from '../../core/services/api-error-handler.service';
import { NotificationService } from '../../core/services/notification.service';
import { TenantListComponent } from './tenant-list/tenant-list.component';
import { firstValueFrom } from 'rxjs';
import { pageEnter, fadeSlideIn } from '../../shared/animations/page-animations';

@Component({
  selector: 'app-super-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, TenantListComponent],
  templateUrl: './super-admin.component.html',
  styleUrl: './super-admin.component.scss',
  animations: [pageEnter, fadeSlideIn]
})
export class SuperAdminComponent implements OnInit {
  private readonly authClient = inject(AuthClient);
  private readonly tenantsClient = inject(TenantsClient);
  private readonly usersApi = inject(UsersApiService);
  private readonly apiErrorHandler = inject(ApiErrorHandlerService);
  private readonly notify = inject(NotificationService);

  activeTab = signal<'platform' | 'staff' | 'tenants'>('platform');
  staffList = signal<any[]>([]);
  isLoading = signal(false);
  isModalOpen = signal(false);

  analytics    = signal<PlatformAnalyticsDto | null>(null);
  isAnalyticsLoading = signal(false);
  impersonatingName = signal<string | null>(null);

  readonly planEntries = computed(() =>
    Object.entries(this.analytics()?.tenantsByPlan ?? {}));

  readonly isPlatformStaffView = computed(() =>
    this.staffList().some(s => s.tenantName));

  readonly totalStaffCount  = computed(() => this.staffList().length);
  readonly activeStaffCount = computed(() =>
    this.staffList().filter(s => s.status === 'Active').length);
  readonly doctorsCount     = computed(() =>
    this.staffList().filter(s => s.role === 'Doctor').length);
  readonly adminsCount      = computed(() =>
    this.staffList().filter(s => s.role === 'Admin').length);

  newStaff = {
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'Admin'
  };

  roles = [
    { value: 'Admin', label: 'مدير عيادة (Admin)' },
    { value: 'Doctor', label: 'طبيب (Doctor)' },
    { value: 'Receptionist', label: 'استقبال (Receptionist)' },
  ];

  ngOnInit() {
    this.loadStaff();
    this.loadAnalytics();
  }

  roleLabel(role: string): string {
    const map: Record<string, string> = {
      Admin: 'مدير عيادة',
      Doctor: 'طبيب',
      Receptionist: 'استقبال',
      SuperAdmin: 'مدير المنصة',
    };
    return map[role] ?? role;
  }

  async loadAnalytics() {
    this.isAnalyticsLoading.set(true);
    try {
      const result = await firstValueFrom(this.tenantsClient.getPlatformAnalytics());
      this.analytics.set(result ?? null);
    } catch (err: any) {
      console.error('[SuperAdmin] loadAnalytics failed:', err);
    } finally {
      this.isAnalyticsLoading.set(false);
    }
  }

  isStub(integration: IntegrationStatusDto | undefined, kind: 'payments' | 'email' | 'sms'): boolean {
    if (!integration) return false;
    return kind === 'payments' ? !integration.paymentsLive
         : kind === 'email'    ? !integration.emailLive
         : !integration.smsLive;
  }

  provider(integration: IntegrationStatusDto | undefined, kind: 'payments' | 'email' | 'sms'): string {
    if (!integration) return '—';
    return kind === 'payments' ? (integration.paymentsProvider ?? '—')
         : kind === 'email'    ? (integration.emailProvider ?? '—')
         : (integration.smsProvider ?? '—');
  }

  async loadStaff() {
    this.isLoading.set(true);
    try {
      const result = await firstValueFrom(this.usersApi.getAll());
      this.staffList.set((result ?? []).map(u => ({
        id: u.id,
        firstName: u.firstName ?? '',
        lastName: u.lastName ?? '',
        email: u.email,
        role: u.role,
        status: u.isActive ? 'Active' : 'Inactive',
        tenantName: u.tenantName ?? null
      })));
    } catch (err: any) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isLoading.set(false);
    }
  }

  openModal() {
    this.newStaff = { firstName: '', lastName: '', email: '', password: '', role: 'Admin' };
    this.isModalOpen.set(true);
  }

  closeModal() {
    this.isModalOpen.set(false);
  }

  async createAccount() {
    this.isLoading.set(true);
    try {
      const command = new RegisterCommand({
        username: this.newStaff.email,
        email: this.newStaff.email,
        password: this.newStaff.password,
        firstName: this.newStaff.firstName,
        lastName: this.newStaff.lastName,
        phoneNumber: '01000000000',
      });
      (command as any).role = this.newStaff.role;

      await firstValueFrom(this.authClient.register(command));
      this.notify.success('تم إنشاء حساب العضو بنجاح');
      this.closeModal();
      await this.loadStaff();
    } catch (err: any) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isLoading.set(false);
    }
  }

  async deactivateStaff(email: string) {
    if (!confirm(`هل أنت متأكد من إيقاف حساب ${email}؟`)) return;
    this.isLoading.set(true);
    try {
      await firstValueFrom(this.usersApi.deactivate(email));
      this.notify.success(`تم إيقاف الحساب ${email} بنجاح`);
      await this.loadStaff();
    } catch (err: any) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isLoading.set(false);
    }
  }
}
