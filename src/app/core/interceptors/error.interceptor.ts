import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { NotificationService } from '../services/notification.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const notifications = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'حدث خطأ غير متوقع';

      if (error.status === 0) {
        errorMessage = 'فشل الاتصال بالخادم. يرجى التحقق من اتصالك بالإنترنت.';
        notifications.error(errorMessage);
      } 
      else if (error.status === 401) {
        errorMessage = 'انتهت صلاحية الجلسة. يرجى تسجيل الدخول مرة أخرى.';
        authService.logout();
        router.navigate(['/auth/login'], { queryParams: { returnUrl: router.url } });
        notifications.warning(errorMessage);
      } 
      else if (error.status === 402) {
        errorMessage = error.error?.detail || error.error || 'تم الوصول للحد الأقصى للباقة. يرجى ترقية اشتراكك.';
        notifications.warning(errorMessage);
      }
      else if (error.status === 403) {
        errorMessage = 'ليس لديك صلاحية لتنفيذ هذا الإجراء.';
        notifications.error(errorMessage);
      } 
      else if (error.status === 404) {
        router.navigate(['/not-found'], { skipLocationChange: true });
      }
      else if (error.status === 422) {
        // Validation errors
        const detail = error.error?.detail || 'فشل التحقق من صحة البيانات';
        notifications.error(detail);
      } 
      else if (error.status === 429) {
        errorMessage = 'طلبات كثيرة جداً. يرجى الانتظار قليلاً.';
        notifications.warning(errorMessage);
      } 
      else if (error.status >= 500) {
        errorMessage = 'خطأ في الخادم. تم إبلاغ فريق الدعم الفني.';
        router.navigate(['/server-error'], { skipLocationChange: true });
        notifications.error(errorMessage);
      }

      return throwError(() => error);
    })
  );
};
