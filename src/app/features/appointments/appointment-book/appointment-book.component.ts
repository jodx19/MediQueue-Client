import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Subject, combineLatest, firstValueFrom, debounceTime, startWith, takeUntil } from 'rxjs';
import {
  BookAppointmentCommand, AppointmentsClient, DoctorsClient,
  VisitType, AppointmentPriority,
} from '../../../core/api/mediqueue-api';
import { NotificationService } from '../../../core/services/notification.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { FormErrorComponent } from '../../../shared/components/form-error/form-error.component';
import { MedicalValidators } from '../../../core/validators/medical.validators';
import { pageEnter } from '../../../shared/animations/page-animations';

@Component({
  selector: 'app-appointment-book',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PageHeaderComponent, FormErrorComponent],
  animations: [pageEnter],
  template: `
    <div dir="rtl" class="font-cairo">
      <app-page-header title="حجز موعد" subtitle="جدولة زيارة مريض جديدة">
        <button class="btn-secondary" (click)="router.navigate(['/appointments'])">إلغاء</button>
      </app-page-header>

      <div class="form-card" @pageEnter>
        <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
          <div class="form-grid">

            <!-- Patient -->
            <div class="field-group">
              <label class="field-label">رقم المريض / MRN *</label>
              <input formControlName="patientId" type="text" class="field-input"
                     [class.error]="c.patientId.invalid && c.patientId.touched"
                     placeholder="أدخل رقم المريض…"/>
              <app-form-error [control]="c.patientId"/>
            </div>

            <!-- Doctor -->
            <div class="field-group">
              <label class="field-label">الطبيب *</label>
              <select formControlName="doctorId" class="field-input"
                      [class.error]="c.doctorId.invalid && c.doctorId.touched">
                <option value="">— اختر الطبيب —</option>
                @for (doc of doctors(); track doc.id) {
                  <option [value]="doc.id">
                    د. {{ doc.fullName }} — {{ specialtyLabel(doc.specialty) }}
                  </option>
                }
              </select>
              <app-form-error [control]="c.doctorId"/>
            </div>

            <!-- Date -->
            <div class="field-group">
              <label class="field-label">التاريخ *</label>
              <input formControlName="date" type="date" class="field-input"
                     [class.error]="c.date.invalid && c.date.touched"
                     [min]="today"
                     data-testid="date-input"/>
              <app-form-error [control]="c.date"/>
            </div>

            <!-- Type -->
            <div class="field-group">
              <label class="field-label">نوع الموعد</label>
              <select formControlName="type" class="field-input">
                @for (t of typeOptions; track t) { <option [value]="t">{{ typeLabel(t) }}</option> }
              </select>
            </div>

            <!-- Priority -->
            <div class="field-group">
              <label class="field-label">الأولوية</label>
              <select formControlName="priority" class="field-input">
                @for (p of priorityOptions; track p) { <option [value]="p">{{ priorityLabel(p) }}</option> }
              </select>
            </div>

            <!-- Available Slots -->
            <div class="field-group field-group--full">
              @if (isLoadingSlots()) {
                <div style="display:flex;align-items:center;gap:8px;padding:8px 0">
                  <span class="spinner"></span>
                  <span class="field-label">جاري تحميل المواعيد المتاحة…</span>
                </div>
              } @else if (c.doctorId.value && c.date.value && !c.date.invalid) {
                <label class="field-label">
                  الميعاد المتاح *
                  <span class="text-muted" style="font-weight:400"> — {{ c.date.value | date:'EEEE, MMM d' }}</span>
                </label>
                @if (availableSlots().length === 0) {
                  <p class="text-muted" style="font-size:13px;margin-top:8px">
                    لا توجد مواعيد متاحة لهذا اليوم.
                  </p>
                } @else {
                  <div class="slots-grid" data-testid="slots-grid">
                    @for (slot of availableSlots(); track slot.startTime) {
                      <button type="button"
                              (click)="selectSlot(slot)"
                              [disabled]="slot.isBooked"
                              [class]="isSelectedSlot(slot) ? 'slot-btn slot-btn--active' : 'slot-btn'">
                        {{ slot.label }}
                      </button>
                    }
                  </div>
                }
                <app-form-error [control]="c.timeSlot"/>
              } @else {
                <p class="text-muted" style="font-size:11px">
                  اختر الطبيب وتاريخاً صالحاً لعرض المواعيد المتاحة.
                </p>
              }
            </div>

            <!-- Reason -->
            <div class="field-group field-group--full">
              <label class="field-label">سبب الزيارة</label>
              <textarea formControlName="reason" class="field-input field-textarea"
                        placeholder="اذكر سبب هذا الموعد…" rows="3"></textarea>
            </div>

          </div>

          <div class="form-actions">
            <button type="button" class="btn-secondary"
                    (click)="router.navigate(['/appointments'])">إلغاء</button>
            <button type="submit" id="btn-book" class="btn-primary" [disabled]="isLoading()">
              @if (isLoading()) { <span class="spinner"></span> جاري الحجز… }
              @else { حجز الموعد }
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .form-card {
      background: #FFFFFF; border: 1px solid #E1E6E9;
      border-radius: 16px; padding: 28px; box-shadow: 0 1px 3px rgba(14,26,32,0.06);
    }
    .form-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
    @media (max-width: 640px) { .form-grid { grid-template-columns: 1fr; } }
    .field-group { display: flex; flex-direction: column; }
    .field-group--full { grid-column: 1 / -1; }
    .field-label {
      font-size: 13px; font-weight: 600;
      color: #0E1A20; margin-bottom: 8px;
    }
    .text-muted { color: #6B7A85; }
    .field-input {
      padding: 10px 14px; border: 1px solid #CDD5DA;
      border-radius: 10px; font-size: 13px; font-family: inherit;
      color: #0E1A20; background: #FFFFFF; outline: none;
      transition: border-color 150ms;
    }
    .field-input:focus  { border-color: #0B6B5D; box-shadow: 0 0 0 3px rgba(11,107,93,0.12); }
    .field-input.error  { border-color: #B42318; }
    .field-textarea { resize: vertical; }
    .slots-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(88px, 1fr));
      gap: 8px; margin-top: 8px;
    }
    .slot-btn {
      padding: 8px 12px; border-radius: 10px; font-variant-numeric: tabular-nums;
      font-size: 12px; font-weight: 500; cursor: pointer;
      border: 1px solid #CDD5DA; color: #3F4E58;
      background: #F4F6F7; transition: all 150ms;
    }
    .slot-btn:hover { border-color: #0B6B5D; color: #0B6B5D; }
    .slot-btn--active {
      border-color: #0B6B5D; background: #E6F2EF;
      color: #0B6B5D; font-weight: 600;
    }
    .form-actions {
      display: flex; justify-content: flex-end; gap: 12px;
      padding-top: 20px; border-top: 1px solid #E1E6E9;
      margin-top: 24px;
    }
    .btn-primary {
      display: inline-flex; align-items: center; gap: 8px;
      background: #0B6B5D; color: white; border: none;
      border-radius: 10px; padding: 10px 22px;
      font-size: 13px; font-weight: 600; cursor: pointer; font-family: inherit;
    }
    .btn-primary:hover:not(:disabled) { background: #085A4E; }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-secondary {
      background: #FFFFFF; color: #0E1A20;
      border: 1px solid #CDD5DA; border-radius: 10px;
      padding: 10px 18px; font-size: 13px; font-weight: 600;
      cursor: pointer; font-family: inherit;
    }
    .btn-secondary:hover { background: #F4F6F7; }
    .spinner {
      width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3);
      border-top-color: white; border-radius: 50%;
      animation: spin 0.7s linear infinite; display: inline-block;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `],
})
export class AppointmentBookComponent implements OnInit, OnDestroy {
  private readonly fb                 = inject(FormBuilder);
  private readonly appointmentsClient = inject(AppointmentsClient);
  private readonly doctorsClient      = inject(DoctorsClient);
  private readonly notifications      = inject(NotificationService);
  readonly router                     = inject(Router);
  private readonly route              = inject(ActivatedRoute);
  private readonly destroy$           = new Subject<void>();

  doctors        = signal<any[]>([]);
  availableSlots = signal<any[]>([]);
  isLoading      = signal(false);
  isLoadingSlots = signal(false);

  readonly today         = new Date().toISOString().split('T')[0];
  readonly typeOptions   = ['Regular', 'FollowUp', 'Emergency', 'Consultation', 'CheckUp'];
  readonly priorityOptions = ['Normal', 'Urgent', 'Low'];

  private readonly typeLabels: Record<string, string> = {
    Regular: 'كشف عادي', FollowUp: 'متابعة', Emergency: 'طوارئ',
    Consultation: 'استشارة', CheckUp: 'فحص شامل',
  };
  private readonly priorityLabels: Record<string, string> = {
    Normal: 'عادي', Urgent: 'عاجل', Low: 'منخفض',
  };

  typeLabel(t: string): string { return this.typeLabels[t] ?? t; }
  priorityLabel(p: string): string { return this.priorityLabels[p] ?? p; }

  /** MedicalSpecialty enum (numeric from API) → Arabic label. */
  readonly specialtyLabels: Record<number, string> = {
    1: 'طب عام', 2: 'قلب وأوعية دموية', 3: 'عظام', 4: 'جلدية',
    5: 'أطفال', 6: 'عيون', 7: 'أنف وأذن وحنجرة', 8: 'مخ وأعصاب',
    9: 'جراحة عامة', 10: 'نساء وتوليد', 11: 'مسالك بولية', 12: 'طب نفسي',
    13: 'غدد صماء', 14: 'جهاز هضمي', 15: 'صدر وجهاز تنفسي', 16: 'كلى',
    17: 'أورام', 18: 'روماتيزم', 19: 'طب أسنان', 20: 'طب طوارئ',
    21: 'باطنة',
  };
  specialtyLabel(value: number | string | undefined): string {
    const n = Number(value);
    return this.specialtyLabels[n] ?? 'طب عام';
  }

  private readonly visitTypeMap: Record<string, VisitType> = {
    Regular: VisitType._1, FollowUp: VisitType._2, Emergency: VisitType._3,
    Consultation: VisitType._4, CheckUp: VisitType._5,
  };
  private readonly priorityMap: Record<string, AppointmentPriority> = {
    Normal: AppointmentPriority._1, Urgent: AppointmentPriority._2, Low: AppointmentPriority._3,
  };

  readonly form = this.fb.group({
    patientId: ['', [Validators.required]],
    doctorId:  ['', [Validators.required]],
    date:      ['', [Validators.required, MedicalValidators.futureDate()]],
    timeSlot:  [null as any, [Validators.required]],
    type:      ['Regular'],
    priority:  ['Normal'],
    reason:    [''],
  });

  get c() { return this.form.controls; }

  async ngOnInit(): Promise<void> {
    // Pre-fill patientId from query param (e.g. navigated from patient detail)
    const patientId = this.route.snapshot.queryParamMap.get('patientId');
    if (patientId) this.c.patientId.setValue(patientId);

    // Load doctors list
    const result = await firstValueFrom(this.doctorsClient.doctorsGET());
    this.doctors.set((result as any).items ?? result ?? []);

    // Reactively load slots whenever doctorId OR date changes
    combineLatest([
      this.c.doctorId.valueChanges.pipe(startWith(this.c.doctorId.value)),
      this.c.date.valueChanges.pipe(startWith(this.c.date.value)),
    ]).pipe(
      debounceTime(300),
      takeUntil(this.destroy$),
    ).subscribe(([doctorId, date]) => {
      // Always reset slot selection when either input changes
      if (this.c.timeSlot.value !== null) this.c.timeSlot.reset(null);
      this.availableSlots.set([]);
      if (doctorId && date && !this.c.date.invalid) {
        this.loadSlots(doctorId, date);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private async loadSlots(doctorId: string, date: string): Promise<void> {
    this.isLoadingSlots.set(true);
    try {
      const avail = await firstValueFrom(
        this.doctorsClient.availability(doctorId, new Date(date))
      );
      // API returns AvailableSlotDto { time: "HH:mm:ss", isBooked } (TimeOnly) —
      // normalize to a Date the rest of the form can use. The trailing "Z" makes
      // JS treat the wall-clock time as-is (no local→UTC shifting), so the API
      // receives the exact clinic-time slot the user clicked (e.g. 09:20 stays 09:20).
      // The label is formatted straight from the wall time string — the Angular
      // date pipe would convert the UTC Date to the browser's timezone and shift it.
      const slots = (avail?.slots ?? []).map((s: any) => {
        const t = (s.time ?? '00:00:00').slice(0, 8);
        const [h, m] = t.split(':').map(Number);
        const ampm = h >= 12 ? 'م' : 'ص';
        const h12 = h % 12 === 0 ? 12 : h % 12;
        return {
          startTime: new Date(`${date}T${t}Z`),
          isBooked: !!s.isBooked,
          label: `${h12}:${String(m).padStart(2, '0')} ${ampm}`,
        };
      });
      this.availableSlots.set(slots);
    } catch {
      this.availableSlots.set([]);
    } finally {
      this.isLoadingSlots.set(false);
    }
  }

  selectSlot(slot: any): void {
    this.c.timeSlot.setValue(slot);
  }

  isSelectedSlot(slot: any): boolean {
    const selected = this.c.timeSlot.value as any;
    if (!selected) return false;
    return selected?.startTime?.getTime() === slot?.startTime?.getTime();
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const slot = v.timeSlot as any;
    this.isLoading.set(true);
    try {
      const command = new BookAppointmentCommand({
        patientId:      v.patientId!,
        doctorId:       v.doctorId!,
        scheduledAt:    slot?.startTime ?? new Date(),
        visitType:      this.visitTypeMap[v.type!]     ?? VisitType._1,
        priority:       this.priorityMap[v.priority!]  ?? AppointmentPriority._1,
        chiefComplaint: v.reason || undefined,
      });
      const result = await firstValueFrom(this.appointmentsClient.appointmentsPOST(command));
      this.notifications.success('تم حجز الموعد بنجاح!');
      this.router.navigate(['/appointments', result.id]);
    } catch (err: any) {
      this.notifications.error(err?.error?.detail ?? 'فشل حجز الموعد.');
    } finally {
      this.isLoading.set(false);
    }
  }
}
