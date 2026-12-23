import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, SearchX, Home } from 'lucide-angular';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  template: `
    <div class="min-h-screen bg-ds-canvas flex items-center justify-center p-8" dir="rtl">
      <div class="mq-card p-10 text-center max-w-md w-full">
        <div class="w-16 h-16 rounded-2xl bg-ds-sunken border border-ds-line flex items-center justify-center mx-auto mb-5 text-ds-ink-3">
          <lucide-icon name="search-x" [size]="32"/>
        </div>
        <h1 class="text-5xl font-semibold text-ds-ink mb-2 tabular-nums">404</h1>
        <h2 class="text-lg font-semibold text-ds-ink mb-2">الصفحة غير موجودة</h2>
        <p class="text-ds-ink-3 text-sm mb-7 leading-relaxed">الصفحة التي تبحث عنها غير موجودة أو تم نقلها.</p>
        <a routerLink="/" class="btn-primary inline-flex items-center gap-2 !py-3 !px-6">
          <lucide-icon name="house" [size]="16"/>
          العودة للرئيسية
        </a>
      </div>
    </div>
  `
})
export class NotFoundComponent {}
