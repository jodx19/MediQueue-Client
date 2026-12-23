import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { trigger, transition, style, animate } from '@angular/animations';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  animations: [
    trigger('toast', [
      transition(':enter', [
        style({ opacity:0, transform:'translateX(100%)' }),
        animate('350ms cubic-bezier(0.34,1.56,0.64,1)',
          style({ opacity:1, transform:'translateX(0)' }))
      ]),
      transition(':leave', [
        animate('200ms ease-in',
          style({ opacity:0, transform:'translateX(100%)' }))
      ])
    ])
  ],
  templateUrl: './toast.component.html',
})
export class ToastComponent {
  readonly notify = inject(NotificationService);
  readonly toasts = this.notify.toasts;

  iconMap: Record<string,string> = {
    // lucide-angular renamed these icons (aliases dropped in newer versions —
    // "x-circle" throws "icon has not been provided" and breaks error toasts)
    success: 'circle-check',
    error:   'circle-x',
    warning: 'triangle-alert',
    info:    'info',
  };
  colorMap: Record<string,string> = {
    success: 'text-ds-st-done-ink bg-ds-st-done-bg border-ds-st-done-ink/25',
    error:   'text-ds-st-late-ink bg-ds-st-late-bg border-ds-st-late-ink/25',
    warning: 'text-ds-st-wait-ink bg-ds-st-wait-bg border-ds-st-wait-ink/25',
    info:    'text-ds-primary bg-ds-primary-tint border-ds-primary/25',
  };
}
