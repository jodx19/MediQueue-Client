import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { getBookingEntryModes, getSpecialties, type LandingCopy, type Lang } from '../data/landing.copy';
import { LpButtonComponent } from '../ui/lp-button.component';

@Component({
  selector: 'app-search-panel',
  standalone: true,
  imports: [FormsModule, LucideAngularModule, LpButtonComponent],
  templateUrl: './search-panel.component.html',
  styleUrls: ['./search-panel.component.scss'],
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchPanelComponent {
  private router = inject(Router);

  readonly t = input.required<LandingCopy>();
  readonly lang = input.required<Lang>();

  readonly searchSpecialty = signal('all');
  readonly bookingEntry = signal('book');
  readonly searchQuery = signal('');

  readonly entryModes = computed(() => getBookingEntryModes(this.lang()));
  readonly specialties = computed(() => getSpecialties(this.lang()));

  onSearchSubmit(event?: Event) {
    if (event) event.preventDefault();
    const specialty = this.searchSpecialty() !== 'all' ? this.searchSpecialty() : null;
    const query = this.searchQuery().trim() || null;
    if (this.bookingEntry() === 'register') {
      this.router.navigate(['/register'], {
        queryParams: { specialty, query },
      });
      return;
    }
    this.router.navigate(['/book'], {
      queryParams: { specialty, query },
    });
  }
}
