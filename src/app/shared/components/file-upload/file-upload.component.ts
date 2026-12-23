import { Component, inject, input, output, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { FormsModule } from '@angular/forms';
import { from, EMPTY, Subscription, concatMap, tap, catchError } from 'rxjs';
import {
  AttachmentService,
  ATTACHMENT_CATEGORIES,
  UploadProgress,
} from '../../../core/services/attachment.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-file-upload',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, FormsModule],
  template: `
    <div class="space-y-4" dir="rtl">
      @if (allowCategoryChange()) {
        <div>
          <label class="mq-label">تصنيف الملف</label>
          <div class="flex flex-wrap gap-2 mt-1.5">
            @for (cat of categories; track cat.value) {
              <button
                type="button"
                (click)="selectedCategory.set(cat.value)"
                [class]="'px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors inline-flex items-center gap-1 ' + (
                  selectedCategory() === cat.value
                    ? 'bg-ds-primary-tint text-ds-primary border-ds-primary/30'
                    : 'bg-ds-surface text-ds-ink-2 border-ds-line hover:border-ds-line-strong'
                )"
              >
                <lucide-icon [name]="cat.icon" [size]="12"/>
                {{ CATEGORY_LABELS[cat.value] }}
              </button>
            }
          </div>
        </div>
      }

      <div
        class="relative border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer"
        [class]="isDragOver() ? 'border-ds-primary bg-ds-primary-tint/50' : 'border-ds-line-strong hover:border-ds-primary/60 bg-ds-canvas'"
        (dragover)="onDragOver($event)"
        (dragleave)="onDragLeave()"
        (drop)="onDrop($event)"
        (click)="fileInput.click()"
      >
        <input
          #fileInput
          type="file"
          class="hidden"
          [accept]="allowedMime"
          (change)="onFilesSelected($event)"
          [multiple]="multiple()"
        />
        <lucide-icon name="upload" [size]="32" class="text-ds-ink-3 mb-3 mx-auto"/>
        <p class="text-ds-ink text-sm font-medium">اسحب الملفات وأفلتها هنا أو انقر للاختيار</p>
        <p class="text-ds-ink-3 text-xs mt-1">JPEG, PNG, WebP, PDF — الحد الأقصى 10 ميجابايت للملف</p>
      </div>

      @for (item of queue(); track item.file.name) {
        <div class="bg-ds-surface rounded-xl border border-ds-line p-4 space-y-2">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2 min-w-0">
              <lucide-icon
                [name]="item.state === 'done' ? 'circle-check' : item.state === 'error' ? 'circle-x' : 'file'"
                [class]="item.state === 'done' ? 'text-ds-st-done-ink' : item.state === 'error' ? 'text-ds-st-late-ink' : 'text-ds-ink-3'"
                [size]="16"
              />
              <span class="text-sm text-ds-ink truncate">{{ item.file.name }}</span>
            </div>
            @if (item.state === 'error') {
              <button (click)="retry(item.file)" class="text-xs text-ds-primary hover:underline">إعادة المحاولة</button>
            }
          </div>
          @if (item.state === 'uploading') {
            <div class="w-full h-1.5 bg-ds-sunken rounded-full overflow-hidden">
              <div
                class="h-full bg-ds-primary rounded-full transition-all duration-300"
                [style.width.%]="item.progress"
              ></div>
            </div>
          }
          @if (item.errorMessage) {
            <p class="text-xs text-ds-st-late-ink">{{ item.errorMessage }}</p>
          }
        </div>
      }
    </div>
  `,
})
export class FileUploadComponent implements OnDestroy {
  private readonly attachmentService = inject(AttachmentService);
  private readonly notification = inject(NotificationService);
  private uploadSubs: Subscription[] = [];

  readonly patientId = input.required<string>();
  readonly clinicalVisitId = input<string>();
  readonly allowCategoryChange = input(true);
  readonly multiple = input(true);

  readonly uploaded = output<UploadProgress>();
  readonly completed = output<void>();

  readonly categories = ATTACHMENT_CATEGORIES;
  readonly allowedMime = 'image/jpeg,image/png,image/webp,application/pdf';
  readonly selectedCategory = signal('LabResult');
  readonly queue = signal<ItemState[]>([]);
  readonly isDragOver = signal(false);

  readonly CATEGORY_LABELS: Record<string, string> = {
    LabResult:     'نتيجة تحليل',
    ImagingReport: 'تقرير أشعة',
    Prescription:  'روشتة',
    Referral:      'خطاب إحالة',
    Consent:       'موافقة علاج',
    InsuranceCard: 'بطاقة تأمين',
    NationalId:    'بطاقة هوية',
    Other:         'أخرى',
  };

  ngOnDestroy() {
    this.uploadSubs.forEach(s => s.unsubscribe());
  }

  onDragOver(e: DragEvent) {
    e.preventDefault();
    this.isDragOver.set(true);
  }

  onDragLeave() {
    this.isDragOver.set(false);
  }

  onDrop(e: DragEvent) {
    e.preventDefault();
    this.isDragOver.set(false);
    const files = e.dataTransfer?.files;
    if (files) this.processFiles(Array.from(files));
  }

  onFilesSelected(e: Event) {
    const input = e.target as HTMLInputElement;
    if (input.files) this.processFiles(Array.from(input.files));
    input.value = '';
  }

  private processFiles(files: File[]) {
    const validFiles: File[] = [];

    for (const file of files) {
      const error = this.attachmentService.validateFile(file);
      this.queue.update(q => [
        ...q,
        { file, state: error ? 'error' : 'pending', progress: 0, errorMessage: error ?? undefined },
      ]);
      if (!error) validFiles.push(file);
    }

    if (validFiles.length === 0) return;

    const sub = from(validFiles).pipe(
      concatMap(file => {
        this.queue.update(q =>
          q.map(i => i.file.name === file.name ? { ...i, state: 'uploading' as const, progress: 0 } : i)
        );
        return this.attachmentService.uploadWithProgress(
          file,
          this.patientId(),
          this.selectedCategory() as any,
          this.clinicalVisitId(),
        ).pipe(
          tap((p: UploadProgress) => {
            this.queue.update(q =>
              q.map(i =>
                i.file.name === p.fileName
                  ? { ...i, progress: p.progress, state: p.state, errorMessage: p.errorMessage, attachmentId: p.attachmentId }
                  : i
              )
            );
            if (p.state === 'done') this.uploaded.emit(p);
          }),
          catchError(() => {
            this.queue.update(q =>
              q.map(i =>
                i.file.name === file.name
                  ? { ...i, state: 'error' as const, errorMessage: 'فشل رفع الملف' }
                  : i
              )
            );
            return EMPTY;
          }),
        );
      }),
    ).subscribe({
      complete: () => {
        const allDone = this.queue().every(i => i.state === 'done' || i.state === 'error');
        if (allDone) this.completed.emit();
      },
    });

    this.uploadSubs.push(sub);
  }

  retry(file: File) {
    this.queue.update(q =>
      q.map(i =>
        i.file.name === file.name
          ? { ...i, state: 'pending', progress: 0, errorMessage: undefined }
          : i
      )
    );
    this.processFiles([file]);
  }
}

interface ItemState {
  file: File;
  state: 'pending' | 'uploading' | 'done' | 'error';
  progress: number;
  errorMessage?: string;
  attachmentId?: string;
}
