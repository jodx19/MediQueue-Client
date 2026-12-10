import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, LucideAngularModule],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private auth   = inject(AuthService);
  private router = inject(Router);
  private route  = inject(ActivatedRoute);

  email    = '';
  password = '';
  showPass = false;

  isLoading = signal(false);
  error     = signal<string|null>(null);

  features = [
    { icon: 'shield-check', text: 'صلاحيات وصول آمنة حسب الدور الوظيفي' },
    { icon: 'activity',     text: 'متابعة لحظية لطابور الانتظار والعيادة' },
    { icon: 'zap',          text: 'إصدار فوري للروشتات والفواتير الرقمية' },
    { icon: 'users',        text: 'إدارة متكاملة لملفات المرضى والـ EMR' },
  ];

  async submit() {
    if (!this.email || !this.password) return;
    this.isLoading.set(true);
    this.error.set(null);
    try {
      await this.auth.login(this.email, this.password);
      const ret = this.route.snapshot.queryParams['returnUrl'];
      const map: Record<string, string> = {
        Admin:        '/dashboard',
        Doctor:       '/my-queue',
        Receptionist: '/appointments',
        Patient:      '/my-portal',            // H-3: was missing → fell to /dashboard
        SuperAdmin:   '/super-admin/tenants',  // H-3: was missing → fell to /dashboard
      };
      await this.router.navigateByUrl(ret || map[this.auth.userRole() ?? ''] || '/dashboard');
    } catch (e: any) {
      console.error('Login failed:', e);
      this.error.set(e?.error?.detail ?? 'البريد الإلكتروني أو كلمة المرور غير صحيحة');
    } finally {
      this.isLoading.set(false);
    }
  }
}
