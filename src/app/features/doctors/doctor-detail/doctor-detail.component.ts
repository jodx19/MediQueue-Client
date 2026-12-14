import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { firstValueFrom } from 'rxjs';
import {
  DoctorsClient, DoctorDto, WorkingShiftDto,
  AddWorkingShiftCommand, UpdateDoctorCommand, DayOfWeek,
} from '../../../core/api/mediqueue-api';
import { NotificationService } from '../../../core/services/notification.service';
import { LoadingSkeletonComponent } from '../../../shared/components/loading-skeleton/loading-skeleton.component';
import { pageEnter } from '../../../shared/animations/page-animations';

type Tab = 'profile' | 'schedule';

// Friendly mapping between DayOfWeek enum values and labels.
// The API exposes DayOfWeek as _0.._6 (Sunday-Saturday) to mirror .NET's
// System.DayOfWeek — keep this table as the single source of truth.
const DAY_LABELS: ReadonlyArray<{ value: DayOfWeek; label: string }> = [
  { value: DayOfWeek._0, label: 'الأحد'    },
  { value: DayOfWeek._1, label: 'الإثنين'  },
  { value: DayOfWeek._2, label: 'الثلاثاء' },
  { value: DayOfWeek._3, label: 'الأربعاء' },
  { value: DayOfWeek._4, label: 'الخميس'   },
  { value: DayOfWeek._5, label: 'الجمعة'   },
  { value: DayOfWeek._6, label: 'السبت'    },
];

function dayLabel(value: DayOfWeek | undefined): string {
  if (value === undefined || value === null) return '—';
  return DAY_LABELS.find(d => d.value === value)?.label ?? String(value);
}

@Component({
  selector: 'app-doctor-detail',
  standalone: true,
  imports: [
    CommonModule, FormsModule, LucideAngularModule,
    LoadingSkeletonComponent,
  ],
  animations: [pageEnter],
  templateUrl: './doctor-detail.component.html',
})
export class DoctorDetailComponent implements OnInit {
  private readonly doctorsClient = inject(DoctorsClient);
  private readonly notify         = inject(NotificationService);
  private readonly route         = inject(ActivatedRoute);
  public  readonly router        = inject(Router);

  // ── Doctor state ─────────────────────────────────────────────────────
  doctor    = signal<DoctorDto | null>(null);
  isLoading = signal(true);
  activeTab = signal<Tab>('profile');
  doctorId  = '';

  // ── Schedule state ───────────────────────────────────────────────────
  // NB: the API exposes per-day availability via availability(id, date) and
  // per-day add/delete via shiftsPOST / shiftsDELETE. There is no GET that
  // returns the entire schedule across all days, so we maintain a local
  // dictionary keyed by DayOfWeek that we hydrate by polling availability()
  // for the next 7 days. This gives the operators a believable weekly view
  // while staying within the existing endpoint surface.
  shiftsByDay        = signal<Partial<Record<DayOfWeek, WorkingShiftDto>>>({});
  isShiftsLoading    = signal(false);
  isSubmitting        = signal(false);
  showAddShift        = signal(false);
  deleteTarget        = signal<DayOfWeek | null>(null);
  readonly dayLabels  = DAY_LABELS;

  // ── Edit-profile state ────────────────────────────────────────────────
  // Persisted via doctorsPUT(id, UpdateDoctorCommand): consultation fee,
  // follow-up fee and availability. Name/specialty/license are identity
  // fields managed by the backend, so they are not editable here.
  isEditing  = signal(false);
  editForm = {
    consultationFee: 0,
    followUpFee:     0,
    isAvailable:     true,
  };

  // ── Add-shift form ────────────────────────────────────────────────────
  newShift = {
    dayOfWeek: DayOfWeek._1, // Monday by default
    startTime: '08:00',
    endTime:   '16:00',
    slotDurationMinutes: 30,
  };

  /** MedicalSpecialty enum: GeneralPractice=1 … InternalMedicine=21 */
  specialtyLabel(s?: number): string {
    const names: Record<number, string> = {
      1: 'طب عام', 2: 'قلب وأوعية دموية', 3: 'عظام', 4: 'جلدية',
      5: 'أطفال', 6: 'عيون', 7: 'أنف وأذن وحنجرة', 8: 'مخ وأعصاب',
      9: 'جراحة عامة', 10: 'نساء وتوليد', 11: 'مسالك بولية', 12: 'طب نفسي',
      13: 'غدد صماء', 14: 'جهاز هضمي', 15: 'صدر وجهاز تنفسي',
      16: 'كلى', 17: 'أورام', 18: 'روماتيزم', 19: 'طب أسنان',
      20: 'طب طوارئ', 21: 'باطنة',
    };
    return names[s ?? 0] ?? '—';
  }

  async ngOnInit() {
    this.doctorId = this.route.snapshot.paramMap.get('id')!;
    try {
      const result = await firstValueFrom(this.doctorsClient.doctorsGET2(this.doctorId));
      this.doctor.set(result);
      // Hydrate schedule in the background — don't block first paint.
      void this.loadShifts();
    } finally {
      this.isLoading.set(false);
    }
  }

  // ── Schedule hydration ───────────────────────────────────────────────
  // Walks the next 7 calendar days, calling availability() for each and
  // collapsing the result onto a DayOfWeek keyed map. Doesn't run on the
  // critical render path; failure of any single day degrades to "no shift
  // for that day" without aborting the rest.
  async loadShifts() {
    if (!this.doctorId) return;
    this.isShiftsLoading.set(true);
    try {
      const map: Partial<Record<DayOfWeek, WorkingShiftDto>> = {};
      const today = new Date();
      // Apply each promise independently so one slow/failed day does not
      // reject the whole batch.
      await Promise.all(
        Array.from({ length: 7 }, (_, i) => {
          const d = new Date(today);
          d.setDate(today.getDate() + i);
          return firstValueFrom(this.doctorsClient.availability(this.doctorId, d))
            .then(av => {
              if (av?.workingShift) {
                map[av.workingShift.dayOfWeek ?? (d.getDay() as DayOfWeek)] = av.workingShift;
              }
            })
            .catch(() => { /* silent per-day degrade */ });
        }),
      );
      this.shiftsByDay.set(map);
    } finally {
      this.isShiftsLoading.set(false);
    }
  }

  // ── Add / delete shifts ──────────────────────────────────────────────
  async addShift() {
    if (!this.doctorId) return;
    this.isSubmitting.set(true);
    try {
      await firstValueFrom(this.doctorsClient.shiftsPOST(
        this.doctorId,
        new AddWorkingShiftCommand({
          dayOfWeek:          this.newShift.dayOfWeek,
          startTime:          this.newShift.startTime,
          endTime:            this.newShift.endTime,
          slotDurationMinutes: this.newShift.slotDurationMinutes,
        }),
      ));
      this.notify.success('تمت إضافة مناوبة العمل بنجاح');
      this.showAddShift.set(false);
      await this.loadShifts();
    } catch (err: any) {
      this.notify.error(err?.error?.detail ?? 'فشل إضافة مناوبة العمل');
    } finally {
      this.isSubmitting.set(false);
    }
  }

  confirmDelete(day: DayOfWeek) {
    this.deleteTarget.set(day);
  }

  cancelDelete() {
    this.deleteTarget.set(null);
  }

  async deleteShift() {
    const day = this.deleteTarget();
    if (!day || !this.doctorId) return;
    this.isSubmitting.set(true);
    try {
      await firstValueFrom(this.doctorsClient.shiftsDELETE(this.doctorId, day));
      this.notify.success('تم حذف المناوبة');
      this.deleteTarget.set(null);
      await this.loadShifts();
    } catch (err: any) {
      this.notify.error(err?.error?.detail ?? 'فشل حذف المناوبة');
    } finally {
      this.isSubmitting.set(false);
    }
  }

  // ── Edit profile ─────────────────────────────────────────────────────
  startEdit() {
    const d = this.doctor();
    if (!d) return;
    this.editForm = {
      consultationFee: d.consultationFee ?? 0,
      followUpFee:     d.followUpFee ?? 0,
      isAvailable:     d.isAvailable ?? true,
    };
    this.isEditing.set(true);
  }

  cancelEdit() {
    this.isEditing.set(false);
  }

  async saveProfile() {
    if (!this.doctorId) return;
    if (this.editForm.consultationFee == null || this.editForm.consultationFee < 0 ||
        this.editForm.followUpFee == null || this.editForm.followUpFee < 0) {
      this.notify.error('يجب أن تكون الرسوم أرقاماً موجبة');
      return;
    }
    this.isSubmitting.set(true);
    try {
      await firstValueFrom(this.doctorsClient.doctorsPUT(
        this.doctorId,
        new UpdateDoctorCommand({
          consultationFee: this.editForm.consultationFee,
          followUpFee:     this.editForm.followUpFee,
          isAvailable:     this.editForm.isAvailable,
        }),
      ));
      this.notify.success('تم تحديث ملف الطبيب بنجاح');
      this.isEditing.set(false);
      const result = await firstValueFrom(this.doctorsClient.doctorsGET2(this.doctorId));
      this.doctor.set(result);
    } catch (err: any) {
      this.notify.error(err?.error?.detail ?? 'فشل تحديث ملف الطبيب');
    } finally {
      this.isSubmitting.set(false);
    }
  }

  // ── View helpers ─────────────────────────────────────────────────────
  dayLabel = dayLabel;

  // Sorted list of days so the grid renders Sun→Sat regardless of the map
  // insertion order (matters because availability() can hydrate in any order).
  readonly sortedDays = computed<DayOfWeek[]>(() =>
    this.dayLabels.map(d => d.value),
  );

  // Whether ANY day has a shift — computed so the empty-state branch in the
  // template can decide without an inline arrow (Angular templates forbid
  // arrow functions in bindings).
  readonly hasAnyShift = computed(() =>
    this.sortedDays().some(d => !!this.shiftsByDay()[d]),
  );
}
