import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppointmentsClient, AppointmentListItemDto } from '../../core/api/mediqueue-api';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';
import { LucideAngularModule, Calendar as CalendarIcon, List, Clock, User, CheckCircle2, XCircle, CalendarPlus, ChevronLeft, ChevronRight, X } from 'lucide-angular';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './appointments.component.html',
  animations: [
    trigger('fade', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease-out', style({ opacity: 1 }))
      ])
    ]),
    trigger('listAnimation', [
      transition('* => *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateY(10px)' }),
          stagger(50, [
            animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
          ])
        ], { optional: true })
      ])
    ]),
    trigger('modalEnter', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.95) translateY(20px)' }),
        animate('400ms cubic-bezier(0.34,1.56,0.64,1)', style({ opacity: 1, transform: 'scale(1) translateY(0)' }))
      ])
    ])
  ]
})
export class AppointmentsComponent {
  readonly LucideIcons = { CalendarIcon, List, Clock, User, CheckCircle2, XCircle, CalendarPlus, ChevronLeft, ChevronRight, X };

  view = signal<'list' | 'calendar'>('list');
  filter = signal<'Today' | 'Upcoming' | 'Past' | 'Cancelled'>('Today');

  isBookModalOpen = signal(false);

  appointments = signal<AppointmentListItemDto[]>([]);
  isLoading = signal(false);

  private appointmentsClient = inject(AppointmentsClient);

  constructor() {
    this.loadAppointments();
  }

  weekDays = ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'];
  calendarHours = ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM'];

  filterLabel(f: string): string {
    return ({ Today: 'اليوم', Upcoming: 'القادمة', Past: 'السابقة', Cancelled: 'الملغاة' } as Record<string, string>)[f] ?? f;
  }

  hourLabel(t: string): string {
    return t.replace('AM', 'ص').replace('PM', 'م');
  }

  setView(v: 'list' | 'calendar') {
    this.view.set(v);
  }

  setFilter(f: 'Today' | 'Upcoming' | 'Past' | 'Cancelled') {
    this.filter.set(f);
    this.loadAppointments();
  }

  loadAppointments() {
    this.isLoading.set(true);
    if (this.filter() === 'Today') {
      this.appointmentsClient.today().subscribe({
        next: (data) => {
          this.appointments.set(data);
          this.isLoading.set(false);
        },
        error: () => this.isLoading.set(false)
      });
    } else if (this.filter() === 'Upcoming') {
      this.appointmentsClient.upcoming(7).subscribe({
        next: (data) => {
          this.appointments.set(data);
          this.isLoading.set(false);
        },
        error: () => this.isLoading.set(false)
      });
    } else {
      this.appointments.set([]);
      this.isLoading.set(false);
    }
  }

  openBookModal() {
    this.isBookModalOpen.set(true);
  }

  closeBookModal() {
    this.isBookModalOpen.set(false);
  }
}
