import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-forbidden',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="forbidden-container" dir="rtl">
      <div class="content" @fadeSlideIn>
        <div class="icon">🚫</div>
        <h1>ممنوع الوصول</h1>
        <p>ليس لديك الصلاحيات اللازمة لعرض هذه الصفحة.</p>
        <div class="actions">
          <button (click)="goHome()" class="btn btn-primary">العودة للرئيسية</button>
          <button (click)="logout()" class="btn btn-ghost">تسجيل الخروج</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .forbidden-container {
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #F4F6F7;
      text-align: center;
      padding: 24px;
      font-family: 'IBM Plex Sans Arabic', 'Cairo', system-ui, sans-serif;
    }
    .content {
      max-width: 400px;
      padding: 40px;
      background: #FFFFFF;
      border: 1px solid #E1E6E9;
      border-radius: 20px;
      box-shadow: 0 12px 32px rgba(14,26,32,0.08);
    }
    .icon {
      font-size: 56px;
      margin-bottom: 20px;
    }
    h1 {
      font-size: 24px;
      font-weight: 600;
      color: #0E1A20;
      margin-bottom: 10px;
    }
    p {
      color: #3F4E58;
      margin-bottom: 28px;
      line-height: 1.65;
    }
    .actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
  `]
})
export class ForbiddenComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  goHome() {
    const role = this.authService.currentUser()?.role;
    const redirectMap: any = {
      'Admin': '/dashboard',
      'Doctor': '/clinical-visits',
      'Receptionist': '/appointments',
    };
    this.router.navigate([redirectMap[role!] ?? '/']);
  }

  logout() {
    this.authService.logout();
  }
}
