import {
  Component,
  inject,
  PLATFORM_ID,
  signal,
  HostListener
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-floating-actions',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './floating-actions.html',
  styleUrls: ['./floating-actions.scss']
})
export class FloatingActionsComponent {
  private platformId = inject(PLATFORM_ID);
  isBrowser = isPlatformBrowser(this.platformId);

  // Responsive display trigger state via Signals
  showScroll = signal(false);

  @HostListener('window:scroll', [])
  onWindowScroll(): void {
    if (this.isBrowser) {
      // Toggle button visibility if user scrolls past 500px down
      const checkScrollY = window.scrollY > 500;
      if (this.showScroll() !== checkScrollY) {
        this.showScroll.set(checkScrollY);
      }
    }
  }

  scrollToTop(): void {
    if (this.isBrowser) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}