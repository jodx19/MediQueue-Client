import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { PatientsClient, SelfRegisterPatientCommand, Gender, BloodType } from '../../../core/api/mediqueue-api';
import { ApiErrorHandlerService } from '../../../core/services/api-error-handler.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-patient-self-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, LucideAngularModule],
  templateUrl: './patient-self-register.component.html',
})
export class PatientSelfRegisterComponent {
  private patientsClient = inject(PatientsClient);
  private apiErrorHandler = inject(ApiErrorHandlerService);
  private router = inject(Router);

  step = signal<1|2|3>(1);
  isLoading = signal(false);
  result = signal<any>(null);
  copied = signal(false);

  form = {
    // Step 1
    firstName: '', lastName: '',
    dateOfBirth: '', gender: 'Male',
    nationalId: '', bloodType: 'Unknown',
    // Step 2
    phone: '', email: '', address: '',
  };

  readonly stepDefs = [
    { num: 1 as const, label: 'البيانات الشخصية' },
    { num: 2 as const, label: 'بيانات التواصل' },
    { num: 3 as const, label: 'المراجعة والتأكيد' },
  ];

  genders = [
    { value: 'Male', label: 'ذكر' },
    { value: 'Female', label: 'أنثى' },
  ];

  bloodTypes = [
    { value: 'A+', label: 'A+' },
    { value: 'A-', label: 'A-' },
    { value: 'B+', label: 'B+' },
    { value: 'B-', label: 'B-' },
    { value: 'AB+', label: 'AB+' },
    { value: 'AB-', label: 'AB-' },
    { value: 'O+', label: 'O+' },
    { value: 'O-', label: 'O-' },
    { value: 'Unknown', label: 'غير معروف' },
  ];

  today = new Date().toISOString().split('T')[0];

  // Map string labels to NSwag enums
  private genderMap: Record<string, Gender> = {
    'Male': Gender._1,
    'Female': Gender._2
  };

  private bloodTypeMap: Record<string, BloodType> = {
    'A+': BloodType._1, 'A-': BloodType._2,
    'B+': BloodType._3, 'B-': BloodType._4,
    'AB+': BloodType._5, 'AB-': BloodType._6,
    'O+': BloodType._7, 'O-': BloodType._8,
    'Unknown': BloodType._0
  };

  reviewItems = computed(() => {
    this.step(); // ensure recalculation when entering step 3
    const genderLabel = this.form.gender === 'Male' ? 'ذكر' : 'أنثى';
    const bloodLabel = this.form.bloodType === 'Unknown' ? 'غير معروف' : this.form.bloodType;
    return [
      { label: 'الاسم بالكامل', value: `${this.form.firstName} ${this.form.lastName}` },
      { label: 'تاريخ الميلاد', value: this.form.dateOfBirth },
      { label: 'النوع', value: genderLabel },
      { label: 'الرقم القومي', value: this.form.nationalId },
      { label: 'رقم الموبايل', value: this.form.phone },
      { label: 'فصيلة الدم', value: bloodLabel },
    ];
  });

  async submit() {
    this.isLoading.set(true);
    try {
      const res = await firstValueFrom(this.patientsClient.selfRegister(
        new SelfRegisterPatientCommand({
          firstName:   this.form.firstName,
          lastName:    this.form.lastName,
          dateOfBirth: new Date(this.form.dateOfBirth),
          gender:      this.genderMap[this.form.gender] ?? Gender._1,
          nationalId:  this.form.nationalId,
          bloodType:   this.bloodTypeMap[this.form.bloodType] ?? BloodType._0,
          phone:       this.form.phone,
          email:       this.form.email || undefined,
          address:     this.form.address || undefined,
        })
      ));
      this.result.set(res);
      this.router.navigate(['/auth/patient-login'], {
        queryParams: { mrn: res.medicalRecordNumber }
      });
    } catch(e:any) {
      this.apiErrorHandler.handle(e);
    } finally {
      this.isLoading.set(false);
    }
  }

  copyMrn() {
    if (this.result()?.medicalRecordNumber) {
      navigator.clipboard.writeText(this.result().medicalRecordNumber);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2500);
    }
  }
}
