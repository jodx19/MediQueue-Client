import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Inject, Optional } from '@angular/core';
import { API_BASE_URL } from '../../../core/api/mediqueue-api';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="verify-page font-cairo" dir="rtl">
      <div class="verify-card">
        <!-- Logo mark -->
        <div class="logo-ring">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24"
               fill="none" stroke="currentColor" stroke-width="2"
               stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1
              4.07 14.3 19.79 19.79 0 0 1 1 5.67 2 2 0 0 1 2.96 3.5h3a2 2 0 0 1 2 1.72
              12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 10.33a16 16 0 0 0 5.58
              5.58l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
          </svg>
        </div>

        @if (state() === 'loading') {
          <div class="state-loading">
            <div class="spinner"></div>
            <h2>جاري تأكيد البريد الإلكتروني…</h2>
            <p>يرجى الانتظار قليلاً ريثما نتحقق من بريدك الإلكتروني.</p>
          </div>
        }

        @if (state() === 'success') {
          <div class="state-success">
            <div class="icon-wrap success">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24"
                   fill="none" stroke="currentColor" stroke-width="2.5"
                   stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 6L9 17l-5-5"/>
              </svg>
            </div>
            <h2>تم تأكيد البريد الإلكتروني!</h2>
            <p>تم تأكيد عنوان بريدك الإلكتروني بنجاح. يمكنك الآن تسجيل الدخول إلى حسابك.</p>
            <button (click)="goToLogin()" class="btn-primary">الانتقال لتسجيل الدخول</button>
          </div>
        }

        @if (state() === 'error') {
          <div class="state-error">
            <div class="icon-wrap error">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24"
                   fill="none" stroke="currentColor" stroke-width="2.5"
                   stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
            </div>
            <h2>فشل التحقق</h2>
            <p>{{ errorMessage() }}</p>
            <button (click)="goToLogin()" class="btn-secondary">العودة لتسجيل الدخول</button>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }

    .verify-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #F4F6F7;
      padding: 1.5rem;
      font-family: 'IBM Plex Sans Arabic', 'Cairo', system-ui, sans-serif;
    }

    .verify-card {
      background: #FFFFFF;
      border: 1px solid #E1E6E9;
      border-radius: 1.25rem;
      padding: 2.5rem 2rem;
      width: 100%;
      max-width: 440px;
      text-align: center;
      box-shadow: 0 10px 32px rgba(14, 26, 32, 0.08);
    }

    .logo-ring {
      width: 56px;
      height: 56px;
      border-radius: 1rem;
      background: #0B6B5D;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1.5rem;
      color: #fff;
    }

    h2 {
      font-size: 1.35rem;
      font-weight: 600;
      color: #0E1A20;
      margin: 0 0 0.65rem;
    }

    p {
      color: #3F4E58;
      font-size: 0.92rem;
      line-height: 1.65;
      margin: 0 0 1.5rem;
    }

    .spinner {
      width: 40px;
      height: 40px;
      border: 3px solid #E6F2EF;
      border-top-color: #0B6B5D;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      margin: 0 auto 1.25rem;
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    .icon-wrap {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1.25rem;
    }

    .icon-wrap.success {
      background: #E8F4EC;
      border: 1px solid rgba(29, 107, 63, 0.25);
      color: #1D6B3F;
    }

    .icon-wrap.error {
      background: #FDECEA;
      border: 1px solid rgba(180, 35, 24, 0.25);
      color: #B42318;
    }

    .btn-primary, .btn-secondary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0.75rem 1.75rem;
      border-radius: 0.75rem;
      font-weight: 600;
      font-size: 0.9rem;
      cursor: pointer;
      transition: all 0.15s;
      border: none;
      text-decoration: none;
    }

    .btn-primary {
      background: #0B6B5D;
      color: #fff;
    }

    .btn-primary:hover { background: #085A4E; }

    .btn-secondary {
      background: #FFFFFF;
      color: #0E1A20;
      border: 1px solid #CDD5DA;
    }

    .btn-secondary:hover { background: #F4F6F7; }
  `]
})
export class VerifyEmailComponent implements OnInit {

  state        = signal<'loading' | 'success' | 'error'>('loading');
  errorMessage = signal('حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.');

  private readonly baseUrl: string;

  constructor(
    private readonly route:  ActivatedRoute,
    private readonly router: Router,
    private readonly http:   HttpClient,
    @Optional() @Inject(API_BASE_URL) baseUrl?: string
  ) {
    this.baseUrl = baseUrl ?? '';
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const userId = params['userId'];
      const token  = params['token'];

      if (!userId || !token) {
        this.errorMessage.set('رابط التحقق غير مكتمل أو يفتقد إلى البيانات المطلوبة.');
        this.state.set('error');
        return;
      }

      this.verifyEmail(userId, token);
    });
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

  private verifyEmail(userId: string, token: string): void {
    this.http.post(
      `${this.baseUrl}/api/Auth/verify-email`,
      { userId, verificationToken: token }
    ).subscribe({
      next: () => this.state.set('success'),
      error: (err: any) => {
        const msg =
          err?.error?.detail ??
          err?.error?.message ??
          (typeof err?.error === 'string' ? err.error : null) ??
          'رابط التحقق غير صالح أو انتهت صلاحيته.';
        this.errorMessage.set(msg);
        this.state.set('error');
      }
    });
  }
}
