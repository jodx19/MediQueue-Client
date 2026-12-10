import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { NavigationEnd, Router, RouterLink, RouterOutlet, RouterLinkActive } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { AuthService } from '../../core/auth/auth.service';
import { SignalRService } from '../../core/services/signalr.service';
import { trigger, transition, style, animate, state } from '@angular/animations';
import { CmdKComponent } from '../../shared/components/cmd-k/cmd-k.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, LucideAngularModule, CmdKComponent],
  templateUrl: './shell.component.html',
  styleUrls: ['./shell.component.scss'],
  animations: [
    trigger('sidebarToggle', [
      state('expanded', style({ width: '260px' })),
      state('collapsed', style({ width: '80px' })),
      transition('expanded <=> collapsed', animate('250ms cubic-bezier(0.4, 0, 0.2, 1)'))
    ])
  ]
})
export class ShellComponent implements OnInit, OnDestroy {
  readonly auth = inject(AuthService);
  readonly signalr = inject(SignalRService);
  private readonly router = inject(Router);

  collapsed = signal(false);
  sidebarState = computed(() => this.collapsed() ? 'collapsed' : 'expanded');

  user = computed(() => this.auth.currentUser());
  role = computed(() => this.auth.userRole());
  roleLabel = computed(() => {
    const r = this.role();
    const map: Record<string, string> = {
      Admin: 'مدير العيادة',
      Doctor: 'طبيب',
      Receptionist: 'موظف استقبال',
      Patient: 'مريض',
      SuperAdmin: 'مدير المنصة',
    };
    return (r && map[r]) || r || '';
  });
  initials = computed(() => this.user()?.name?.[0]?.toUpperCase() || 'م');

  isImpersonating = computed(() => this.auth.impersonationState());
  impersonatorEmail = computed(() => this.auth.impersonatorEmail ?? '');

  /** Exit the support session: restore the SuperAdmin session, stay in-app. */
  endImpersonation() {
    if (this.auth.endImpersonation()) {
      this.router.navigate(['/super-admin']);
    }
  }

  connected = computed(() => this.signalr.connectionState() === 'connected');
  notifCount = computed(() => this.signalr.notificationCount());
  showNotifs = signal(false);

  private readonly currentUrl = signal(this.router.url);

  pageTitle = computed(() => {
    const url = this.currentUrl();
    if (/\/patients\/[0-9a-f-]{36}/.test(url)) return 'ملف المريض';
    if (/\/doctors\/[0-9a-f-]{36}/.test(url)) return 'ملف الطبيب';
    if (/\/invoices\/[0-9a-f-]{36}/.test(url)) return 'تفاصيل الفاتورة';
    if (/\/clinical-visits\/[0-9a-f-]{36}/.test(url)) return 'ملف الزيارة السريرية (EMR)';
    if (url.startsWith('/dashboard')) return 'لوحة تحكم العيادة';
    if (url.startsWith('/my-queue')) return 'الطابور الحي للعيادة';
    if (url.startsWith('/clinical-visits')) return 'الكشوفات والزيارات الطبية';
    if (url.startsWith('/appointments')) return 'المواعيد والحجوزات';
    if (url.startsWith('/patients')) return 'المرضى';
    if (url.startsWith('/doctors')) return 'الأطباء';
    if (url.startsWith('/invoices')) return 'الفواتير والمدفوعات';
    if (url.startsWith('/reports')) return 'التقارير المالية والإحصائية';
    if (url.startsWith('/super-admin/tenants')) return 'إدارة العيادات المشتركة';
    if (url.startsWith('/super-admin')) return 'إدارة المنصة';
    if (url.startsWith('/audit-logs')) return 'سجل النشاط والمراجعة';
    if (url.startsWith('/settings')) return 'إعدادات العيادة';
    return 'لوحة التحكم';
  });

  constructor() {
    this.router.events
      .pipe(takeUntilDestroyed(), filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => this.currentUrl.set(this.router.url));
  }

  navItems = computed(() => {
    const role       = this.role();
    const superAdmin = this.auth.isSuperAdmin();
    const items = [
      { label: 'لوحة التحكم',        path: '/dashboard',           icon: 'layout-dashboard', roles: ['Admin'] },
      { label: 'الطابور الحي',       path: '/my-queue',            icon: 'activity',         roles: ['Doctor'] },
      { label: 'الزيارات الطبية',    path: '/clinical-visits',     icon: 'file-text',        roles: ['Doctor', 'Admin'] },
      { label: 'المواعيد والحجوزات', path: '/appointments',        icon: 'calendar',         roles: ['Admin', 'Receptionist'] },
      { label: 'المرضى',             path: '/patients',            icon: 'users',            roles: ['Admin', 'Receptionist'] },
      { label: 'الأطباء',            path: '/doctors',             icon: 'stethoscope',      roles: ['Admin', 'Receptionist'] },
      { label: 'الفواتير',           path: '/invoices',            icon: 'receipt',          roles: ['Admin', 'Receptionist'] },
      { label: 'التقارير',           path: '/reports',             icon: 'chart-column',     roles: ['Admin', 'Doctor'] },
      { label: 'إدارة المنصة',       path: '/super-admin',         icon: 'shield-check',     roles: ['SuperAdmin'] },
      ...(superAdmin ? [{ label: 'إدارة العيادات', path: '/super-admin/tenants', icon: 'building-2', roles: ['SuperAdmin'] }] : []),
      { label: 'سجل النشاط',         path: '/audit-logs',          icon: 'shield-alert',     roles: ['Admin'] },
      { label: 'إعدادات العيادة',    path: '/settings',            icon: 'settings',         roles: ['Admin'] },
    ];
    return items.filter(item => role && item.roles.includes(role));
  });

  async ngOnInit() {
    await this.signalr.connect();
  }

  async ngOnDestroy() {
    await this.signalr.disconnect();
  }

  toggleSidebar() {
    this.collapsed.update(v => !v);
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/auth/login']);
  }
}
