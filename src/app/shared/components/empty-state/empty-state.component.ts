import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  template: `
    <div class="flex flex-col items-center justify-center py-16 text-center" dir="rtl">
      <div class="w-16 h-16 rounded-2xl bg-ds-primary-tint border border-ds-primary/20 flex items-center justify-center mb-5 text-ds-primary">
        <lucide-icon [name]="icon" [size]="28"/>
      </div>
      <h3 class="text-ds-ink font-semibold text-lg mb-2">{{ title }}</h3>
      <p class="text-ds-ink-3 text-sm max-w-xs mb-6">{{ description || message }}</p>
      @if (ctaLabel && ctaRoute) {
        <a [routerLink]="ctaRoute" class="btn-primary !px-6 !py-2.5">
          {{ ctaLabel }}
        </a>
      }
    </div>
  `,
})
export class EmptyStateComponent {
  @Input() icon = 'inbox';
  @Input() title = 'لا توجد بيانات بعد';
  @Input() description = '';
  @Input() message = '';
  @Input() ctaLabel = '';
  @Input() ctaRoute = '';
}
