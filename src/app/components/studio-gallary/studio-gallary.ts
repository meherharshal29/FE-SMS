import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, AfterViewInit, ViewChildren, QueryList, ElementRef, signal, computed, inject, PLATFORM_ID, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GalleryItem, GalleryService } from '../../services/gallery/gallery';
import { Footer } from "../../common/footer/footer";

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-studio-gallery',
  standalone: true,
  imports: [CommonModule, Footer],
  templateUrl: './studio-gallary.html',
  styleUrl: './studio-gallary.scss'
})
export class StudioGalleryComponent implements OnInit, AfterViewInit {
  @ViewChildren('itemRef') itemRefs!: QueryList<ElementRef>;

  private galleryService = inject(GalleryService);
  private platformId = inject(PLATFORM_ID);
  private router = inject(Router);

  // --- Signals ---
  allItems = signal<GalleryItem[]>([]);
  activeFilter = signal<string>('all');
  displayLimit = signal<number>(12); // Clean default base pagination scale
  selectedItem = signal<GalleryItem | null>(null);

  ngOnInit() {
    this.loadGallery();
  }

  /**
   * Loads real data from the Backend API
   */
  loadGallery() {
    this.galleryService.getGalleryItems().subscribe({
      next: (data) => {
        this.allItems.set(data);
        if (isPlatformBrowser(this.platformId)) {
          setTimeout(() => this.initAnimations(), 200);
        }
      },
      error: (err) => console.error('Error fetching studio gallery:', err)
    });
  }

  /**
   * Computed logic for Filtering and Pagination
   */
  filteredItems = computed(() => {
    const data = this.allItems();
    if (!Array.isArray(data)) return [];

    const filter = this.activeFilter();
    const limit = this.displayLimit();

    const filtered = filter === 'all'
      ? data
      : data.filter(i => i.mediaType === filter);

    return filtered.slice(0, limit);
  });

  /**
   * Determines visibility of the "LOAD MORE" button
   */
  hasMore = computed(() => {
    const filter = this.activeFilter();
    const data = this.allItems();

    const filteredCount = filter === 'all'
      ? data.length
      : data.filter(i => i.mediaType === filter).length;

    return this.displayLimit() < filteredCount;
  });

  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId) && this.allItems().length > 0) {
      this.initAnimations();
    }
  }

  /**
   * GSAP Animation - Staggered Fade-in
   */
  initAnimations() {
    if (this.itemRefs && this.itemRefs.length > 0) {
      const elements = this.itemRefs.map(i => i.nativeElement);

      gsap.fromTo(
        elements,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.04,
          duration: 0.5,
          ease: 'power2.out',
        }
      );
    }
  }

  loadMore() {
    this.displayLimit.update(current => current + 12);
    setTimeout(() => this.initAnimations(), 100);
  }

  setFilter(filter: string) {
    this.activeFilter.set(filter);
    this.displayLimit.set(12);
    setTimeout(() => this.initAnimations(), 100);
  }

  /**
   * Helper utility class mapper to map structural layout classes dynamically per item data ID patterns
   * mimicking your screenshot layout variations cleanly
   */
  getGridSizeClass(item: GalleryItem, index: number): string {
    if (item.size) return item.size; // If backend explicitly defines a size field, respect it first

    // Fallback automatic row-spanning sequence formula to ensure seamless dense masonry grids
    const remainder = index % 4;
    if (remainder === 0) return 'normal';
    if (remainder === 1) return 'medium';
    if (remainder === 2) return 'tall';
    return 'medium';
  }

  /**
   * Lightbox Control
   */
  openLightbox(item: GalleryItem) {
    this.selectedItem.set(item);
    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = 'hidden';
    }
  }

  closeLightbox() {
    this.selectedItem.set(null);
    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = '';
    }
  }
}