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
  initials = computed(() => this.user()?.name?.[0]?.toUpperCase() || 'U');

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

  // Derive the top-bar page title from the active URL — a plain signal stayed
  // "Dashboard" no matter which page the user opened. router.url is not a
  // reactive source, so track it in a signal updated on NavigationEnd.
  private readonly currentUrl = signal(this.router.url);

  pageTitle = computed(() => {
    const url = this.currentUrl();
    // Detail pages: show the record context instead of the list title.
    if (/\/patients\/[0-9a-f-]{36}/.test(url)) return 'Patient Details';
    if (/\/doctors\/[0-9a-f-]{36}/.test(url)) return 'Doctor Details';
    if (/\/invoices\/[0-9a-f-]{36}/.test(url)) return 'Invoice Details';
    if (/\/clinical-visits\/[0-9a-f-]{36}/.test(url)) return 'Clinical Visit';
    if (url.startsWith('/dashboard')) return 'Dashboard';
    if (url.startsWith('/my-queue')) return 'My Queue';
    if (url.startsWith('/clinical-visits')) return 'Clinical Visits';
    if (url.startsWith('/appointments')) return 'Appointments';
    if (url.startsWith('/patients')) return 'Patients';
    if (url.startsWith('/doctors')) return 'Doctors';
    if (url.startsWith('/invoices')) return 'Invoices';
    if (url.startsWith('/reports')) return 'Reports';
    if (url.startsWith('/super-admin/tenants')) return 'Tenant Management';
    if (url.startsWith('/super-admin')) return 'Staff Admin';
    if (url.startsWith('/audit-logs')) return 'Audit Logs';
    if (url.startsWith('/settings')) return 'Settings';
    return 'Dashboard';
  });

  constructor() {
    this.router.events
      .pipe(takeUntilDestroyed(), filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => this.currentUrl.set(this.router.url));
  }

  navItems = computed(() => {
    const role        = this.role();
    const superAdmin  = this.auth.isSuperAdmin();
    const items = [
      { label: 'Dashboard',         path: '/dashboard',              icon: 'layout-dashboard', roles: ['Admin'] },
      { label: 'My Queue',          path: '/my-queue',               icon: 'activity',         roles: ['Doctor'] },
      { label: 'Clinical Visits',   path: '/clinical-visits',        icon: 'file-text',        roles: ['Doctor', 'Admin'] },
      { label: 'Appointments',      path: '/appointments',           icon: 'calendar',         roles: ['Admin', 'Receptionist'] },
      // H-4: Doctor removed — /patients list route blocks Doctor (detail /patients/:id still accessible)
      { label: 'Patients',          path: '/patients',               icon: 'users',            roles: ['Admin', 'Receptionist'] },
      { label: 'Doctors',           path: '/doctors',                icon: 'stethoscope',      roles: ['Admin', 'Receptionist'] },
      { label: 'Invoices',          path: '/invoices',               icon: 'receipt',          roles: ['Admin', 'Receptionist'] },
      { label: 'Reports',           path: '/reports',                icon: 'chart-column',     roles: ['Admin', 'Doctor'] },
      // Staff management is SuperAdmin-only: superAdminGuard redirects any
      // non-super user back to /dashboard, so don't advertise it to Admin.
      { label: 'Staff Admin',       path: '/super-admin',            icon: 'shield-check',     roles: ['SuperAdmin'] },
      // H-5: Tenant Management — uses isSuperAdmin() to cover both role='SuperAdmin' and email-based superadmin
      ...(superAdmin ? [{ label: 'Tenant Management', path: '/super-admin/tenants', icon: 'building-2', roles: ['SuperAdmin'] }] : []),
      { label: 'Audit Logs',        path: '/audit-logs',             icon: 'shield-alert',     roles: ['Admin'] },
      { label: 'Settings',          path: '/settings',               icon: 'settings',         roles: ['Admin'] },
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
