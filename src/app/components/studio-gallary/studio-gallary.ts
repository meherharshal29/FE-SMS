import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, AfterViewInit, ViewChildren, QueryList, ElementRef, signal, computed, inject, PLATFORM_ID, OnInit, effect } from '@angular/core';
import { Router } from '@angular/router';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { NgxUiLoaderService, NgxUiLoaderModule } from 'ngx-ui-loader';
import { GalleryItem, GalleryService } from '../../services/gallery/gallery';
import { Footer } from "../../common/footer/footer";

gsap.registerPlugin(ScrollTrigger);

const GALLERY_LOADER_ID = 'studio-gallery-loader';

@Component({
  selector: 'app-studio-gallery',
  standalone: true,
  imports: [CommonModule, Footer, NgxUiLoaderModule],
  templateUrl: './studio-gallary.html',
  styleUrl: './studio-gallary.scss'
})
export class StudioGalleryComponent implements OnInit, AfterViewInit {
  // Use 'read: ElementRef' explicitly to guarantee accurate native element mapping references
  @ViewChildren('itemRef', { read: ElementRef }) itemRefs!: QueryList<ElementRef>;

  private galleryService = inject(GalleryService);
  private platformId = inject(PLATFORM_ID);
  private router = inject(Router);
  private ngxLoader = inject(NgxUiLoaderService);

  // --- Signals State Machine ---
  allItems = signal<GalleryItem[]>([]);
  activeFilter = signal<string>('all');
  displayLimit = signal<number>(12); // Base default pagination scale
  selectedItem = signal<GalleryItem | null>(null);
  isLoading = signal<boolean>(true);
  loadError = signal<boolean>(false);

  // Skeleton placeholder sizing pattern — mirrors getGridSizeClass() rotation
  skeletonSizes = ['normal', 'medium', 'tall', 'medium'];
  skeletonPlaceholders = Array.from({ length: 12 }, (_, i) => i);

  constructor() {
    /**
     * FIXED: Reactive template side-effect watch framework block.
     * Triggers the GSAP animation engine every time the visible, filtered dataset updates.
     */
    effect(() => {
      // Establish reactive dependencies on dataset filters
      const items = this.filteredItems();

      if (isPlatformBrowser(this.platformId) && items.length > 0 && !this.isLoading()) {
        // Safe timeout execution cycle allows Angular layout lifecycles to complete template paints
        setTimeout(() => this.initAnimations(), 50);
      }
    });
  }

  ngOnInit() {
    this.loadGallery();
  }

  /**
   * Loads verified layout records from the backend API
   */
  loadGallery() {
    this.isLoading.set(true);
    this.loadError.set(false);
    this.ngxLoader.startLoader(GALLERY_LOADER_ID);

    this.galleryService.getGalleryItems().subscribe({
      next: (res: any) => {
        // API responses might return nested layouts (e.g., res.data or raw array maps)
        const targetData = Array.isArray(res) ? res : (res?.data || []);

        // Handle backend database structures (snake_case conversion fallbacks)
        const sanitizedData: GalleryItem[] = targetData.map((item: any) => ({
          id: Number(item.id),
          mediaType: item.mediaType || item.media_type || 'photo',
          url: item.url,
          thumbnailUrl: item.thumbnailUrl || item.thumbnail_url || item.url,
          title: item.title || 'Untitled',
          category: item.category || 'General',
          size: item.size || null
        }));

        this.allItems.set(sanitizedData);
        this.isLoading.set(false);
        this.ngxLoader.stopLoader(GALLERY_LOADER_ID);
      },
      error: (err) => {
        console.error('Error fetching studio gallery pipeline parameters:', err);
        this.allItems.set([]); // Defends layout structure integrity against crashes
        this.isLoading.set(false);
        this.loadError.set(true);
        this.ngxLoader.stopLoader(GALLERY_LOADER_ID);
      }
    });
  }

  /**
   * Computed processing logic for Filtering and Pagination
   */
  filteredItems = computed(() => {
    const data = this.allItems();
    if (!Array.isArray(data) || data.length === 0) return [];

    const filter = this.activeFilter();
    const limit = this.displayLimit();

    const filtered = filter === 'all'
      ? data
      : data.filter(i => i.mediaType?.toLowerCase() === filter.toLowerCase());

    return filtered.slice(0, limit);
  });

  /**
   * Handles visibility of the "LOAD MORE" pagination controls
   */
  hasMore = computed(() => {
    const filter = this.activeFilter();
    const data = this.allItems();
    if (!Array.isArray(data)) return false;

    const filteredCount = filter === 'all'
      ? data.length
      : data.filter(i => i.mediaType?.toLowerCase() === filter.toLowerCase()).length;

    return this.displayLimit() < filteredCount;
  });

  ngAfterViewInit() {
    // Dynamic initialization changes monitored explicitly within the constructor effect logic blocks
    this.itemRefs.changes.subscribe(() => {
      if (isPlatformBrowser(this.platformId) && !this.isLoading()) {
        this.initAnimations();
      }
    });
  }

  /**
   * GSAP Animation - Fluid Staggered Fade-in Layout Execution Engine
   */
  initAnimations() {
    if (!isPlatformBrowser(this.platformId) || !this.itemRefs) return;

    const elements = this.itemRefs.map(i => i.nativeElement).filter(el => el !== undefined);

    if (elements.length > 0) {
      // Clear trailing animation allocations to prevent frame execution memory leaks
      gsap.killTweensOf(elements);

      gsap.fromTo(
        elements,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.05,
          duration: 0.6,
          ease: 'power3.out',
          overwrite: 'auto'
        }
      );
    }
  }

  loadMore() {
    this.displayLimit.update(current => current + 12);
  }

  setFilter(filter: string) {
    this.activeFilter.set(filter);
    this.displayLimit.set(12); // Reset page limits back to baseline default offsets
  }

  /**
   * Masonry Grid-sizing formula helper class allocation maps
   */
  getGridSizeClass(item: GalleryItem, index: number): string {
    if (item.size) return item.size;

    const remainder = index % 4;
    if (remainder === 0) return 'normal';
    if (remainder === 1) return 'medium';
    if (remainder === 2) return 'tall';
    return 'medium';
  }

  getSkeletonSizeClass(index: number): string {
    return this.skeletonSizes[index % this.skeletonSizes.length];
  }

  /**
   * Lightbox Canvas Interaction Controls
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