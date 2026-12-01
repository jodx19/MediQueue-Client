import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { getRegisteredClinics, type LandingCopy, type Lang } from '../data/landing.copy';
import { LpSectionComponent } from '../ui/lp-section.component';
import { LpEyebrowComponent } from '../ui/lp-eyebrow.component';

@Component({
  selector: 'app-tenants-showcase',
  standalone: true,
  imports: [FormsModule, RouterLink, LucideAngularModule, LpSectionComponent, LpEyebrowComponent],
  templateUrl: './tenants-showcase.component.html',
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TenantsShowcaseComponent {
  private router = inject(Router);

  readonly t = input.required<LandingCopy>();
  readonly lang = input.required<Lang>();
  readonly registeredClinics = computed(() => getRegisteredClinics(this.lang()));

  // Tenant Quick Direct Access
  readonly tenantDirectCode = signal('');
  readonly tenantDirectError = signal(false);

  goToTenantDirect() {
    const code = this.tenantDirectCode().trim().toLowerCase();
    if (!code) {
      this.tenantDirectError.set(true);
      return;
    }
    this.tenantDirectError.set(false);
    this.router.navigate(['/auth/login'], { queryParams: { tenant: code } });
  }
}
