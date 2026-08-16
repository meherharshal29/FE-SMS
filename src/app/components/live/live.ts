import { Component, OnInit, AfterViewInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LiveService } from '../../services/live/live';
import { Footer } from "../../common/footer/footer";
import { FloatingActionsComponent } from "../floating-actions/floating-actions";
import { MaterialModule } from "../../shared/material/material-module";
import { LivePackagesListComponent } from "../live-packages-list/live-packages-list";

@Component({
  selector: 'app-live',
  standalone: true,
  imports: [CommonModule, FormsModule, Footer, FloatingActionsComponent, MaterialModule, LivePackagesListComponent],
  templateUrl: './live.html',
  styleUrls: ['./live.scss']
})
export class LiveComponent implements OnInit, AfterViewInit, OnDestroy {

  // ---- Portfolio state ----
  lives: any[] = [];
  error = false;
  loading = true;

  skeletonRows = Array.from({ length: 5 });

  expanded: { [index: number]: boolean } = {};

  // ---- Carousel state ----
  @ViewChild('cardsTrack') cardsTrack?: ElementRef<HTMLElement>;
  canScrollLeft = false;
  canScrollRight = false;

  // ---- View All (grid) state ----
  showAll = false;

  // ---- Auto-scroll state ----
  private autoScrollInterval: any = null;
  private readonly autoScrollDelay = 3000; // ms between auto-scroll steps
  private isPaused = false;

  constructor(private liveService: LiveService) { }

  ngOnInit() {
    this.loadLives();
  }

  ngAfterViewInit(): void {
    // initial check once the view (and skeletons) are painted
    setTimeout(() => this.updateScrollState(), 0);
    this.startAutoScroll();
  }

  ngOnDestroy(): void {
    this.stopAutoScroll();
  }

  loadLives() {
    this.loading = true;
    this.error = false;

    this.liveService.getAllLives().subscribe({
      next: (res: any) => {
        this.lives = res.data || [];
        this.loading = false;
        // re-check scroll state once real cards render
        setTimeout(() => this.updateScrollState(), 0);
      },
      error: (err) => {
        console.error(err);
        this.error = true;
        this.loading = false;
      }
    });
  }

  trackByLive(index: number, live: any): any {
    return live.id ?? index;
  }

  toggleExpand(index: number) {
    this.expanded[index] = !this.expanded[index];
  }

  getPlayableUrl(live: any): string {
    return live.youtube_url || '#';
  }

  getImage(live: any): string {
    return live.image || 'assets/images/default-live.jpg';
  }

  // ---- Carousel controls ----
  onTrackScroll(): void {
    this.updateScrollState();
  }

  updateScrollState(): void {
    const el = this.cardsTrack?.nativeElement;
    if (!el) { return; }
    const maxScroll = el.scrollWidth - el.clientWidth;
    this.canScrollLeft = el.scrollLeft > 4;
    this.canScrollRight = el.scrollLeft < maxScroll - 4;
  }

  scrollCards(direction: 'left' | 'right'): void {
    const el = this.cardsTrack?.nativeElement;
    if (!el) { return; }

    const firstCard = el.querySelector('.live-card') as HTMLElement | null;
    const cardWidth = firstCard ? firstCard.getBoundingClientRect().width : el.clientWidth * 0.8;
    const gap = 20; // keep in sync with $gap in scss
    const amount = cardWidth + gap;

    el.scrollBy({ left: direction === 'left' ? -amount : amount, behavior: 'smooth' });

    // scroll event fires async during smooth scroll; nudge state shortly after
    setTimeout(() => this.updateScrollState(), 350);
  }

  // ---- Auto-scroll ----
  startAutoScroll(): void {
    this.stopAutoScroll();
    this.autoScrollInterval = setInterval(() => {
      if (this.isPaused || this.showAll || this.loading || this.error) { return; }
      const el = this.cardsTrack?.nativeElement;
      if (!el) { return; }

      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 4) { return; } // nothing to scroll

      if (el.scrollLeft >= maxScroll - 4) {
        // looped back to start
        el.scrollTo({ left: 0, behavior: 'smooth' });
        this.canScrollLeft = false;
        this.canScrollRight = true;
      } else {
        this.scrollCards('right');
      }
    }, this.autoScrollDelay);
  }

  stopAutoScroll(): void {
    if (this.autoScrollInterval) {
      clearInterval(this.autoScrollInterval);
      this.autoScrollInterval = null;
    }
  }

  pauseAutoScroll(): void {
    this.isPaused = true;
  }

  resumeAutoScroll(): void {
    this.isPaused = false;
  }

  // ---- View All toggle ----
  toggleViewAll(): void {
    this.showAll = !this.showAll;

    if (this.showAll) {
      this.stopAutoScroll();
    } else {
      this.startAutoScroll();
      setTimeout(() => this.updateScrollState(), 0);
    }
  }
}