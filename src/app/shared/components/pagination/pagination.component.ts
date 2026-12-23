import {
  Component, Input, Output, EventEmitter,
  computed, WritableSignal,
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (totalPages() > 1) {
      <div class="mq-pagination" dir="rtl">

        <!-- Info -->
        <p class="text-xs text-ds-ink-3 tabular-nums">
          عرض
          <span class="text-ds-ink font-semibold">
            <bdi>{{ from() }}–{{ to() }}</bdi>
          </span>
          من
          <span class="text-ds-ink font-semibold"><bdi>{{ total() }}</bdi></span>
        </p>

        <!-- Controls -->
        <div class="flex items-center gap-1.5">

          <!-- Prev -->
          <button
            (click)="onPageChange(currentPage() - 1)"
            [disabled]="currentPage() === 1"
            class="mq-page-btn"
            aria-label="الصفحة السابقة">
            السابق
          </button>

          <!-- Page numbers (max 5 visible) -->
          @for (page of visiblePages(); track page) {
            @if (page === -1) {
              <span class="px-2 text-ds-ink-3 text-xs">...</span>
            } @else {
              <button
                (click)="onPageChange(page)"
                class="tabular-nums"
                [class]="page === currentPage()
                  ? 'mq-page-btn-active'
                  : 'mq-page-btn'">
                <bdi>{{ page }}</bdi>
              </button>
            }
          }

          <!-- Next -->
          <button
            (click)="onPageChange(currentPage() + 1)"
            [disabled]="currentPage() === totalPages()"
            class="mq-page-btn"
            aria-label="الصفحة التالية">
            التالي
          </button>
        </div>
      </div>
    }
  `,
})
export class PaginationComponent {
  @Input({ required: true }) total!: WritableSignal<number>;
  @Input({ required: true }) pageSize = 20;
  @Input({ required: true }) currentPage!: WritableSignal<number>;
  @Output() pageChange = new EventEmitter<number>();

  readonly totalPages = computed(() =>
    Math.ceil(this.total() / this.pageSize)
  );

  readonly from = computed(() =>
    (this.currentPage() - 1) * this.pageSize + 1
  );

  readonly to = computed(() =>
    Math.min(this.currentPage() * this.pageSize, this.total())
  );

  readonly visiblePages = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];

    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    pages.push(1);

    if (current > 3) pages.push(-1);

    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    for (let i = start; i <= end; i++) pages.push(i);

    if (current < total - 2) pages.push(-1);

    pages.push(total);

    return pages;
  });

  onPageChange(page: number) {
    if (page < 1 || page > this.totalPages()) return;
    this.pageChange.emit(page);
  }
}
