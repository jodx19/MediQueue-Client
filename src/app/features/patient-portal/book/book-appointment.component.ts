import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { firstValueFrom, Subject, combineLatest, of, debounceTime, filter, tap, switchMap, catchError, finalize, takeUntil } from 'rxjs';
import {
  PatientsClient,
  DoctorsClient,
  AppointmentsClient,
  BookAppointmentCommand,
  VisitType,
  AppointmentPriority,
  DoctorSummaryDto,
  AvailableSlotDto,
} from '../../../core/api/mediqueue-api';
import { AuthService } from '../../../core/auth/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ApiErrorHandlerService } from '../../../core/services/api-error-handler.service';
import { MedicalValidators } from '../../../core/validators/medical.validators';
import { FormErrorComponent } from '../../../shared/components/form-error/form-error.component';

type Step = 1 | 2 | 3 | 4;

interface PatientLookup {
  id: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  mrn?: string;
}

@Component({
  selector: 'app-book-appointment',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, LucideAngularModule, FormErrorComponent],
  templateUrl: './book-appointment.component.html',
  styleUrl: './book-appointment.component.scss',
})
export class BookAppointmentComponent implements OnInit, OnDestroy {
  private readonly fb               = inject(FormBuilder);
  private readonly patientsClient   = inject(PatientsClient);
  private readonly doctorsClient    = inject(DoctorsClient);
  private readonly apptClient       = inject(AppointmentsClient);
  private readonly authService      = inject(AuthService);
  private readonly notify           = inject(NotificationService);
  private readonly apiErrorHandler  = inject(ApiErrorHandlerService);
  private readonly router           = inject(Router);
  private readonly route            = inject(ActivatedRoute);
  private readonly destroy$         = new Subject<void>();

  // ── UI state ────────────────────────────────────────────────────────────────
  step             = signal<Step>(1);
  isLoadingPatient = signal(false);
  isLoadingDoctors = signal(false);
  isLoadingSlots   = signal(false);
  isSaving         = signal(false);

  // ── Data signals ────────────────────────────────────────────────────────────
  foundPatient  = signal<PatientLookup | null>(null);
  doctors       = signal<DoctorSummaryDto[]>([]);
  slots         = signal<AvailableSlotDto[]>([]);
  selectedDoctor = signal<DoctorSummaryDto | null>(null);
  confirmed     = signal<{ referenceNumber: string; doctorName: string; scheduledAt: Date } | null>(null);

  // ── Step definitions (stepper) ───────────────────────────────────────────────
  readonly stepDefs = [
    { num: 1 as const, label: 'بياناتك' },
    { num: 2 as const, label: 'التخصص' },
    { num: 3 as const, label: 'الطبيب والوقت' },
    { num: 4 as const, label: 'التأكيد' },
  ];

  // ── Specialties (bilingual with icons) ──────────────────────────────────────
  readonly specialtiesAr = [
    { en: 'General Medicine',  ar: 'طب عام',         icon: '🩺' },
    { en: 'Cardiology',        ar: 'قلب وأوعية دموية', icon: '❤️' },
    { en: 'Dermatology',       ar: 'جلدية وتجميل',   icon: '✨' },
    { en: 'Orthopedics',       ar: 'عظام ومفاصل',    icon: '🦴' },
    { en: 'Pediatrics',        ar: 'أطفال وحديثي الولادة', icon: '👶' },
    { en: 'Gynecology',        ar: 'نساء وتوليد',    icon: '🌸' },
    { en: 'Neurology',         ar: 'مخ وأعصاب',      icon: '🧠' },
    { en: 'ENT',               ar: 'أنف وأذن وحنجرة', icon: '👂' },
    { en: 'Ophthalmology',     ar: 'عيون ورمد',      icon: '👁️' },
    { en: 'Dentistry',         ar: 'أسنان وتقويم',   icon: '🦷' },
  ];

  // ── English list (kept for API compatibility) ────────────────────────────────
  readonly specialties = this.specialtiesAr.map(s => s.en);

  readonly tomorrow = computed(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });

  // ── Reactive form ────────────────────────────────────────────────────────────
  // MRN lookup form (step 1)
  readonly mrnForm = this.fb.group({
    mrn: ['', Validators.required],
  });

  // Specialty selection (step 2) — tracked by signal, no form control needed
  selectedSpecialty = signal<string>('');
  initialDoctorQuery = signal<string>('');
  showAllDoctors = signal<boolean>(false);
  readonly visibleDoctors = computed(() => {
    const list = this.doctors();
    if (this.showAllDoctors()) return list;
    const q = this.initialDoctorQuery().trim().toLowerCase();
    const spec = this.selectedSpecialty();
    const specAr = this.selectedSpecialtyAr().toLowerCase();
    const filtered = list.filter(doc => {
      const nameMatch = !q || (doc.fullName ?? '').toLowerCase().includes(q);
      const docSpecLabel = this.specialtyLabel(doc.specialty).toLowerCase();
      const specMatch = !spec || docSpecLabel.includes(specAr) || String(doc.specialty ?? '').toLowerCase().includes(spec.toLowerCase());
      return nameMatch && specMatch;
    });
    return filtered.length > 0 ? filtered : list;
  });
  readonly selectedSpecialtyAr = computed(() =>
    this.specialtiesAr.find(s => s.en === this.selectedSpecialty())?.ar ?? this.selectedSpecialty()
  );

  specialtyLabel(s: any): string {
    if (s == null) return this.selectedSpecialtyAr() || 'طب عام';
    const numMap: Record<number, string> = {
      1: 'طب عام', 2: 'قلب وأوعية دموية', 3: 'عظام ومفاصل', 4: 'جلدية وتجميل',
      5: 'أطفال وحديثي الولادة', 6: 'عيون ورمد', 7: 'أنف وأذن وحنجرة', 8: 'مخ وأعصاب',
      9: 'جراحة عامة', 10: 'نساء وتوليد', 11: 'مسالك بولية', 12: 'طب نفسي',
      13: 'غدد صماء', 14: 'جهاز هضمي', 15: 'صدر وجهاز تنفسي', 16: 'كلى',
      17: 'أورام', 18: 'روماتيزم', 19: 'أسنان وتقويم', 20: 'طب طوارئ', 21: 'باطنة عامة',
    };
    const n = Number(s);
    if (!Number.isNaN(n) && numMap[n]) return numMap[n];
    const str = String(s);
    const byEn = this.specialtiesAr.find(item => item.en.toLowerCase() === str.toLowerCase());
    return byEn?.ar ?? str;
  }

  formatSlot(time?: string): string {
    if (!time) return '';
    const [hStr, mStr] = time.split(':');
    const h = Number(hStr);
    const m = Number(mStr ?? 0);
    if (Number.isNaN(h)) return time;
    const period = h >= 12 ? 'م' : 'ص';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${String(m).padStart(2, '0')} ${period}`;
  }

  formatScheduledDate(d?: Date): string {
    if (!d) return '';
    return new Date(d).toLocaleString('ar-EG', {
      weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
    });
  }

  copyReference(): void {
    const ref = this.confirmed()?.referenceNumber;
    if (!ref) return;
    navigator.clipboard.writeText(ref);
    this.notify.success('تم نسخ رقم المرجع بنجاح ✓');
  }

  // Doctor + Slot form (step 3)
  readonly slotForm = this.fb.group({
    doctorId: ['', Validators.required],
    date:     ['', [Validators.required, MedicalValidators.futureDate()]],
    timeSlot: ['', Validators.required],
  });

  // Reason form (step 3 sub-section)
  readonly detailForm = this.fb.group({
    chiefComplaint: [''],
    notes:          [''],
  });

  // ── Lifecycle ─────────────────────────────────────────────────────────────────
  ngOnInit(): void {
    const spParam = (this.route.snapshot.queryParamMap.get('specialty') || '').toLowerCase();
    const queryParam = (this.route.snapshot.queryParamMap.get('query') || '').trim();
    const landingSpecialtyMap: Record<string, string> = {
      dental: 'Dentistry',
      derma: 'Dermatology',
      pediatrics: 'Pediatrics',
      eyes: 'Ophthalmology',
      ortho: 'Orthopedics',
      internal: 'General Medicine',
      gynecology: 'Gynecology',
      cardiology: 'Cardiology',
    };
    const mappedSpec = landingSpecialtyMap[spParam]
      ?? this.specialties.find(s => s.toLowerCase() === spParam)
      ?? '';
    if (mappedSpec) {
      this.selectedSpecialty.set(mappedSpec);
    }
    if (queryParam) {
      this.initialDoctorQuery.set(queryParam);
    }

    // Auto-fill patient if logged in as Patient role
    const user = this.authService.currentUser();
    if (user?.role === 'Patient' && user.patientId) {
      this.foundPatient.set({ id: user.patientId, fullName: user.name });
      if (mappedSpec) {
        this.selectSpecialty(mappedSpec);
      } else {
        this.step.set(2);
      }
    }

    // Reactive slot loading: doctorId + date → availability
    combineLatest([
      this.slotForm.controls.doctorId.valueChanges,
      this.slotForm.controls.date.valueChanges,
    ]).pipe(
      filter(([doctorId, date]) => !!doctorId && !!date),
      debounceTime(300),
      tap(() => {
        this.isLoadingSlots.set(true);
        this.slots.set([]);
        this.slotForm.controls.timeSlot.reset('');
      }),
      switchMap(([doctorId, date]) =>
        // NSwag: availability(id: string, date?: Date) → Observable<DoctorAvailabilityDto>
        this.doctorsClient.availability(doctorId!, new Date(date!)).pipe(
          catchError(err => {
            this.apiErrorHandler.handle(err);
            return of(null);
          }),
          finalize(() => this.isLoadingSlots.set(false)),
        )
      ),
      takeUntil(this.destroy$),
    ).subscribe(avail => {
      // DoctorAvailabilityDto.slots: AvailableSlotDto[] — filter out booked slots
      this.slots.set(avail?.slots?.filter(s => !s.isBooked) ?? []);
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ── Step 1: Patient lookup ────────────────────────────────────────────────────
  async findPatient(): Promise<void> {
    const mrn = this.mrnForm.controls.mrn.value?.trim();
    if (!mrn) return;
    this.isLoadingPatient.set(true);
    try {
      const p = await firstValueFrom(this.patientsClient.mrn(mrn));
      this.foundPatient.set(p as PatientLookup);
      this.notify.success(`أهلاً بك مجدداً، ${(p as any).firstName ?? (p as any).fullName ?? 'مريضنا العزيز'}!`);
    } catch {
      this.notify.error('لم يتم العثور على ملف طبي بهذا الرقم. يرجى التسجيل أولاً.');
    } finally {
      this.isLoadingPatient.set(false);
    }
  }

  // ── Step 2: Specialty → load doctors ─────────────────────────────────────────
  async selectSpecialty(spec: string): Promise<void> {
    this.selectedSpecialty.set(spec);
    this.step.set(3);
    this.isLoadingDoctors.set(true);
    try {
      // NSwag: doctorsGET(page?, size?) → PagedResult with .items: DoctorSummaryDto[]
      const result = await firstValueFrom(this.doctorsClient.doctorsGET(1, 100));
      this.doctors.set(result?.items ?? []);
    } catch (err) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isLoadingDoctors.set(false);
    }
  }

  // ── Step 3: Doctor selection ──────────────────────────────────────────────────
  selectDoctor(doc: DoctorSummaryDto): void {
    this.selectedDoctor.set(doc);
    this.slotForm.controls.doctorId.setValue(doc.id ?? '');
    // Reset date + slot when doctor changes
    this.slotForm.controls.date.reset('');
    this.slotForm.controls.timeSlot.reset('');
    this.slots.set([]);
  }

  selectSlot(time: string): void {
    this.slotForm.controls.timeSlot.setValue(time);
  }

  onDateChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.slotForm.controls.date.setValue(value);
    this.slotForm.controls.date.markAsTouched();
  }

  setStep(s: Step): void {
    this.step.set(s);
  }

  // ── Step 4: Submit ────────────────────────────────────────────────────────────
  async confirmBooking(): Promise<void> {
    if (this.slotForm.invalid) {
      this.slotForm.markAllAsTouched();
      return;
    }

    if (this.isLoadingSlots()) {
      this.notify.info('جاري تحميل المواعيد...');
      return;
    }

    const patient = this.foundPatient();
    if (!patient) {
      this.notify.error('يرجى تحديد بيانات المريض أولاً.');
      return;
    }

    this.isSaving.set(true);
    try {
      const sv = this.slotForm.getRawValue();
      const dv = this.detailForm.getRawValue();
      const doc = this.selectedDoctor();

      // NSwag: BookAppointmentCommand — scheduledAt: Date, visitType: VisitType, priority: AppointmentPriority
      const hhmm = (sv.timeSlot ?? '09:00').slice(0, 5);
      const command = new BookAppointmentCommand({
        patientId:      patient.id,
        doctorId:       sv.doctorId!,
        // Slot times are clinic wall-clock time. The backend strips any UTC
        // marker and stores the literal digits, so the slot must travel as a
        // "Z" (fake-UTC) timestamp — without it the browser serializes the
        // time in local UTC+2/UTC+3 and the appointment lands 2–3 hours early.
        scheduledAt:    new Date(`${sv.date}T${hhmm}:00Z`),
        visitType:      VisitType._1,
        priority:       AppointmentPriority._1,
        chiefComplaint: dv.chiefComplaint || undefined,
        notes:          dv.notes || undefined,
      });

      // NSwag: appointmentsPOST(body) → Observable<AppointmentDto>
      const result = await firstValueFrom(this.apptClient.appointmentsPOST(command));

      this.confirmed.set({
        referenceNumber: result.id?.substring(0, 8).toUpperCase() ?? 'N/A',
        doctorName:      `د. ${doc?.fullName ?? ''}`,
        scheduledAt:     result.scheduledAt ?? new Date(`${sv.date}T${sv.timeSlot}:00`),
      });
      this.step.set(4);
      this.notify.success('تم حجز الموعد بنجاح ✓');
    } catch (err) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isSaving.set(false);
    }
  }
}
