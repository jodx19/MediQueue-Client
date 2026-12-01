import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import type { LandingCopy } from '../data/landing.copy';

@Component({
  selector: 'app-announcement-bar',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  templateUrl: './announcement-bar.component.html',
  styleUrls: ['./announcement-bar.component.scss'],
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnnouncementBarComponent {
  readonly t = input.required<LandingCopy>();
  readonly showAnnouncement = model(true);

  dismissAnnouncement() {
    this.showAnnouncement.set(false);
  }
}
