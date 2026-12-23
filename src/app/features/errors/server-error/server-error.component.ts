import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, AlertTriangle, RefreshCw } from 'lucide-angular';

@Component({
  selector: 'app-server-error',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  template: `
    <div class="min-h-screen bg-ds-canvas flex items-center justify-center p-8" dir="rtl">
      <div class="mq-card p-10 text-center max-w-md w-full">
        <div class="w-16 h-16 rounded-2xl bg-ds-st-wait-bg border border-ds-st-wait-ink/20 flex items-center justify-center mx-auto mb-5 text-ds-st-wait-ink">
          <lucide-icon name="triangle-alert" [size]="32"/>
        </div>
        <h1 class="text-5xl font-semibold text-ds-ink mb-2 tabular-nums">500</h1>
        <h2 class="text-lg font-semibold text-ds-ink mb-2">خطأ في الخادم</h2>
        <p class="text-ds-ink-3 text-sm mb-7 leading-relaxed">حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى لاحقاً.</p>
        <div class="flex gap-3 justify-center">
          <button (click)="location.reload()" class="btn-primary inline-flex items-center gap-2 !py-3 !px-5">
            <lucide-icon name="refresh-cw" [size]="16"/>
            إعادة المحاولة
          </button>
          <a routerLink="/" class="btn-secondary inline-flex items-center gap-2 !py-3 !px-5">
            العودة للرئيسية
          </a>
        </div>
      </div>
    </div>
  `
})
export class ServerErrorComponent {
  location = window.location;
}
