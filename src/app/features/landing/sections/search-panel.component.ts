import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { getCities, getSpecialties, type LandingCopy, type Lang } from '../data/landing.copy';
import { LpButtonComponent } from '../ui/lp-button.component';

@Component({
  selector: 'app-search-panel',
  standalone: true,
  imports: [FormsModule, RouterLink, LucideAngularModule, LpButtonComponent],
  templateUrl: './search-panel.component.html',
  styleUrls: ['./search-panel.component.scss'],
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchPanelComponent {
  private router = inject(Router);

  readonly t = input.required<LandingCopy>();
  readonly lang = input.required<Lang>();

  readonly searchMode = signal<'clinic' | 'telehealth' | 'home'>('clinic');
  readonly searchSpecialty = signal('all');
  readonly searchCity = signal('all');
  readonly searchQuery = signal('');

  readonly cities = computed(() => getCities(this.lang()));
  readonly specialties = computed(() => getSpecialties(this.lang()));

  onSearchSubmit(event?: Event) {
    if (event) event.preventDefault();
    this.router.navigate(['/book'], {
      queryParams: {
        mode: this.searchMode(),
        specialty: this.searchSpecialty() !== 'all' ? this.searchSpecialty() : null,
        city: this.searchCity() !== 'all' ? this.searchCity() : null,
        query: this.searchQuery().trim() || null
      }
    });
  }
}
