import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { ApiErrorHandlerService } from '../../../core/services/api-error-handler.service';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';

import { environment } from '../../../../environments/environment';

const PAGE_SIZE = 50;

interface AuditLogDto {
  id: string;
  userId: string | null;
  userEmail: string | null;
  userRole: string | null;
  action: string;
  entityName: string | null;
  impersonatorEmail: string | null;
  timestamp: string;
  isSuccess: boolean;
  errorMessage: string | null;
}

@Component({
  selector: 'app-audit-log',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, PaginationComponent],
  templateUrl: './audit-log.component.html',
})
export class AuditLogComponent implements OnInit {
  private readonly apiErrorHandler = inject(ApiErrorHandlerService);
  private readonly http = inject(HttpClient);

  isLoading = signal(false);
  logs      = signal<AuditLogDto[]>([]);
  page      = signal(1);
  total     = signal(0);

  fromDate = '';
  toDate = '';
  entityFilter = '';

  async ngOnInit() {
    await this.loadLogs();
  }

  async loadLogs() {
    this.isLoading.set(true);
    try {
      let params = new HttpParams()
        .set('page', this.page().toString())
        .set('pageSize', PAGE_SIZE.toString());

      if (this.fromDate) {
        params = params.set('from', new Date(this.fromDate + 'T00:00:00').toISOString());
      }
      if (this.toDate) {
        // Inclusive end-of-day so records on the selected day are not excluded.
        params = params.set('to', new Date(this.toDate + 'T23:59:59.999').toISOString());
      }

      if (this.entityFilter) {
        params = params.set('entityName', this.entityFilter.trim());
      }

      const response = await firstValueFrom(
        this.http.get<any>(`${environment.apiBaseUrl}/api/audit-logs`, { params })
      );

      // The global interceptor unwraps the outer ApiResponse<T> by default in some setups,
      // but let's handle both unwrapped and wrapped structures safely.
      const data = response?.items !== undefined ? response : response?.data;
      
      this.logs.set(data?.items || []);
      this.total.set(data?.totalCount || 0);
    } catch (err) {
      this.apiErrorHandler.handle(err);
    } finally {
      this.isLoading.set(false);
    }
  }

  onFilterChange() {
    this.page.set(1);
    void this.loadLogs();
  }

  clearFilters() {
    this.fromDate = '';
    this.toDate = '';
    this.entityFilter = '';
    this.onFilterChange();
  }

  onPageChange(newPage: number) {
    this.page.set(newPage);
    void this.loadLogs();
  }
}
