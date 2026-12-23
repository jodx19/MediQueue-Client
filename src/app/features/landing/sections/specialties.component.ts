import { ChangeDetectionStrategy, Component, ElementRef, computed, input, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { ScrollRevealDirective } from '../../../shared/directives/scroll-reveal.directive';
import { getSpecialties, type LandingCopy, type Lang } from '../data/landing.copy';
import { LpEyebrowComponent } from '../ui/lp-eyebrow.component';

@Component({
  selector: 'app-specialties',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, ScrollRevealDirective, LpEyebrowComponent],
  templateUrl: './specialties.component.html',
  styleUrls: ['../landing.shared.scss'],
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpecialtiesComponent {
  readonly t = input.required<LandingCopy>();
  readonly lang = input.required<Lang>();
  readonly specialties = computed(() => getSpecialties(this.lang()));

  private readonly track = viewChild<ElementRef<HTMLElement>>('track');

  scrollTrack(direction: 'prev' | 'next') {
    const el = this.track()?.nativeElement;
    if (!el) return;
    const isRtl = this.t().dir === 'rtl';
    const step = 320;
    const delta = direction === 'next' ? (isRtl ? -step : step) : (isRtl ? step : -step);
    el.scrollBy({ left: delta, behavior: 'smooth' });
  }
}
