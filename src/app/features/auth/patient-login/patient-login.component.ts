import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { AuthClient, AuthResponseDto } from '../../../core/api/mediqueue-api';
import { AuthService } from '../../../core/auth/auth.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-patient-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, LucideAngularModule],
  templateUrl: './patient-login.component.html',
})
export class PatientLoginComponent implements OnInit {
  private readonly authClient = inject(AuthClient);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  mrn = '';
  dateOfBirth = '';
  clinicSubdomain = '';
  isLoading = signal(false);
  errorMsg = signal('');

  features = [
    { label: 'متابعة رقم دورك في الطابور لحظياً', icon: 'clock' },
    { label: 'سجل الروشتات والأدوية الرقمية الآمن', icon: 'pill' },
    { label: 'الفواتير المعتمدة وسجل المدفوعات', icon: 'receipt' },
    { label: 'الأرشيف الطبي الكامل ونتائج التحاليل', icon: 'file-text' },
  ];

  ngOnInit(): void {
    const prefilledMrn = this.route.snapshot.queryParamMap.get('mrn');
    if (prefilledMrn) {
      this.mrn = prefilledMrn;
    }
    const prefilledClinic = this.route.snapshot.queryParamMap.get('clinic');
    if (prefilledClinic) {
      this.clinicSubdomain = prefilledClinic.trim().toLowerCase();
    }
  }

  async onSubmit() {
    if (!this.mrn.trim() || !this.dateOfBirth) {
      this.errorMsg.set('يرجى إدخال الرقم الطبي (MRN) وتاريخ الميلاد للمتابعة.');
      return;
    }
    this.isLoading.set(true);
    this.errorMsg.set('');
    try {
      // Backend binds DateOnly — it only accepts "yyyy-MM-dd". Sending a JS
      // Date object (plain literal, no PatientLoginCommand.toJSON) produced a
      // full ISO timestamp "…T00:00:00.000Z" and the request 400'd.
      const payload: { mrn: string; dateOfBirth: string; clinicSubdomain?: string } = {
        mrn: this.mrn.trim(),
        dateOfBirth: this.dateOfBirth,
      };
      const slug = this.clinicSubdomain.trim().toLowerCase();
      if (slug) {
        payload.clinicSubdomain = slug;
      }

      const response = await firstValueFrom(
        this.authClient.patientLogin(payload as any)
      );
      // Manually build session from response
      await this.authService.loginFromResponse(response as AuthResponseDto);
      this.router.navigate(['/my-portal']);
    } catch (err: any) {
      this.errorMsg.set(
        err?.error?.detail || err?.error || 'الرقم الطبي أو تاريخ الميلاد غير صحيح، يرجى التأكد والمحاولة مرة أخرى.'
      );
    } finally {
      this.isLoading.set(false);
    }
  }
}
