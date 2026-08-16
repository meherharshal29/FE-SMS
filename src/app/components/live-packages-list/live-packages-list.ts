import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  ViewChild,
  ElementRef,
  inject,
  NgZone,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NgxUiLoaderService, NgxUiLoaderModule } from 'ngx-ui-loader';
import { LiveService } from '../../services/live/live';

@Component({
  selector: 'app-live-packages-list',
  standalone: true,
  imports: [CommonModule, RouterLink, NgxUiLoaderModule],
  templateUrl: './live-packages-list.html',
  styleUrls: ['./live-packages-list.scss']
})
export class LivePackagesListComponent implements OnInit, AfterViewInit, OnDestroy {

  public packages: any[] = [];
  public isLoading = true;
  public error = '';

  // --- Carousel Tracking State ---
  public canScrollLeft = false;
  public canScrollRight = false;
  public showAll = signal<boolean>(false);

  @ViewChild('cardsTrack') cardsTrack!: ElementRef<HTMLDivElement>;

  // --- Auto-Scroll Orchestration State ---
  private autoScrollInterval: any = null;
  private readonly autoScrollDelay = 3000; // Match parent component intervals
  private isPaused = false;

  private liveService = inject(LiveService);
  private uiLoader = inject(NgxUiLoaderService);
  private zone = inject(NgZone);

  public skeletonRows = Array.from({ length: 5 });

  ngOnInit(): void {
    this.loadPackages();
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.updateScrollState(), 0);
    this.startAutoScroll();
  }

  ngOnDestroy(): void {
    this.stopAutoScroll();
  }

  public loadPackages(): void {
    this.error = '';
    this.isLoading = true;
    this.uiLoader.start();

    this.liveService.getAllPackages().subscribe({
      next: (response) => {
        if (response?.success && Array.isArray(response.data)) {
          this.packages = response.data;
        } else if (Array.isArray(response)) {
          this.packages = response;
        } else {
          this.packages = [];
        }
        this.isLoading = false;
        this.uiLoader.stop();
        setTimeout(() => this.updateScrollState(), 0);
      },
      error: (err) => {
        console.error('Failed to load live packages:', err);
        this.error = err.error?.message || 'Failed to load live packages. Please try again later.';
        this.isLoading = false;
        this.uiLoader.stop();
      }
    });
  }

  public toggleViewAll(): void {
    this.showAll.set(!this.showAll());
    if (this.showAll()) {
      this.stopAutoScroll();
    } else {
      this.startAutoScroll();
      setTimeout(() => this.updateScrollState(), 0);
    }
  }

  public trackByPackage(index: number, pkg: any): any {
    return pkg.id ?? index;
  }

  public truncate(text: string, limit: number = 110): string {
    if (!text) return '';
    return text.length > limit ? text.substring(0, limit) + '...' : text;
  }

  public bookNow(id: number): void {
    window.location.href = `/live-packages/${id}`;
  }

  // ====================== DYNAMIC CAROUSEL CORE SCROLL ======================

  public onTrackScroll(): void {
    this.updateScrollState();
  }

  public updateScrollState(): void {
    const el = this.cardsTrack?.nativeElement;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    this.canScrollLeft = el.scrollLeft > 4;
    this.canScrollRight = el.scrollLeft < maxScroll - 4;
  }

  public scrollCards(direction: 'left' | 'right'): void {
    const el = this.cardsTrack?.nativeElement;
    if (!el) return;

    const firstCard = el.querySelector('.live-card') as HTMLElement | null;
    const cardWidth = firstCard ? firstCard.getBoundingClientRect().width : el.clientWidth * 0.8;
    const gap = 20; // Keep in exact synchronization with $gap SCSS variable token
    const amount = cardWidth + gap;

    el.scrollBy({ left: direction === 'left' ? -amount : amount, behavior: 'smooth' });
    setTimeout(() => this.updateScrollState(), 350);
  }

  // ====================== INTERVAL CYCLING RUNTIME ======================

  public startAutoScroll(): void {
    this.stopAutoScroll();
    this.zone.runOutsideAngular(() => {
      this.autoScrollInterval = setInterval(() => {
        if (this.isPaused || this.showAll() || this.isLoading || this.error) return;
        const el = this.cardsTrack?.nativeElement;
        if (!el) return;

        const maxScroll = el.scrollWidth - el.clientWidth;
        if (maxScroll <= 4) return;

        if (el.scrollLeft >= maxScroll - 4) {
          el.scrollTo({ left: 0, behavior: 'smooth' });
          this.canScrollLeft = false;
          this.canScrollRight = true;
        } else {
          this.scrollCards('right');
        }
      }, this.autoScrollDelay);
    });
  }

  public stopAutoScroll(): void {
    if (this.autoScrollInterval) {
      clearInterval(this.autoScrollInterval);
      this.autoScrollInterval = null;
    }
  }

  public pauseAutoScroll(): void {
    this.isPaused = true;
  }

  public resumeAutoScroll(): void {
    this.isPaused = false;
  }
}