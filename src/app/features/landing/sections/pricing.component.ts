import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { getPricingPlans, type LandingCopy, type Lang } from '../data/landing.copy';
import { LpSectionComponent } from '../ui/lp-section.component';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [FormsModule, RouterLink, LucideAngularModule, LpSectionComponent],
  templateUrl: './pricing.component.html',
  styleUrls: ['./pricing.component.scss'],
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PricingComponent {
  readonly t = input.required<LandingCopy>();
  readonly lang = input.required<Lang>();
  readonly pricingPlans = computed(() => getPricingPlans(this.lang()));

  // ROI calculator inputs stay owned by the landing shell: the copy module
  // derives the "hours saved" figure from them.
  readonly calcDoctors = model.required<number>();
  readonly calcPatientsPerDay = model.required<number>();
  readonly calcConsultationFee = model.required<number>();

  readonly monthlyVezeetaLoss = input.required<number>();
  readonly netClinicSavingsMonthly = input.required<number>();
}
