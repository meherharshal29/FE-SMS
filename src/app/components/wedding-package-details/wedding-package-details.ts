import {
  Component,
  OnInit,
  inject,
  PLATFORM_ID,
  signal,
  HostListener,
  OnDestroy
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterModule, Router, NavigationEnd } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { PackageService } from '../../services/package/package';
import { Footer } from "../../common/footer/footer";
import { FloatingActionsComponent } from "../floating-actions/floating-actions";

@Component({
  selector: 'app-wedding-package-details',
  standalone: true,
  imports: [CommonModule, RouterModule, Footer, FloatingActionsComponent],
  templateUrl: './wedding-package-details.html',
  styleUrl: './wedding-package-details.scss',
})
export class WeddingPackageDetails implements OnInit, OnDestroy {
  package = signal<any>(null);
  suggestedPackages = signal<any[]>([]);
  loading = signal<boolean>(true);

  // Responsive / Viewport State Tracking Signals
  showScroll = signal(false);
  isBrowser = signal(false);

  // Lightbox Frame Module State Engine Signals
  lightboxOpen = signal(false);
  currentImageIndex = signal(0);

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private packageService = inject(PackageService);
  private platformId = inject(PLATFORM_ID);
  private subscriptions = new Subscription();

  ngOnInit(): void {
    this.isBrowser.set(isPlatformBrowser(this.platformId));

    // Listen to parameter changes directly for instantaneous updates
    const routeSub = this.route.params.subscribe(params => {
      const id = params['id'];
      if (id) {
        this.loadPackageDetails(id);
      }
    });
    this.subscriptions.add(routeSub);

    if (this.isBrowser()) {
      const navSub = this.router.events.pipe(
        filter(event => event instanceof NavigationEnd)
      ).subscribe(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
      });
      this.subscriptions.add(navSub);
    }
  }

  loadPackageDetails(id: string | number): void {
    this.loading.set(true);
    this.packageService.getPackageById(id).subscribe({
      next: (res: any) => {
        const data = res?.data || res;
        if (data) {
          const processedData = this.processPackageView(data);
          this.package.set(processedData);
          this.loadSuggestions(data.category, id);
        }
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error fetching package details:', err);
        this.loading.set(false);
      }
    });
  }

  loadSuggestions(category: string, currentId: string | number): void {
    this.packageService.getActivePackages(category).subscribe({
      next: (res: any) => {
        const data = res?.data || res;
        if (Array.isArray(data)) {
          // Filter out current active package item and pick top 4 items
          const suggestions = data.filter((p: any) => String(p.id) !== String(currentId)).slice(0, 4);
          this.suggestedPackages.set(suggestions);
        }
      },
      error: (err) => {
        console.error('Error fetching suggestions:', err);
      }
    });
  }

  private processPackageView(pkg: any): any {
    if (!pkg) return null;
    const inclusions: string[] = [];
    const flags = [
      { key: 'includesDrone', label: 'Aerial Drone 4K Coverage' },
      { key: 'includesCandid', label: 'Candid Photography' },
      { key: 'includesCinematicVideo', label: 'Cinematic Teaser & Highlights' },
      { key: 'includesTraditionalVideo', label: 'Full Length Traditional Video' },
      { key: 'includesPreWedding', label: 'Pre-Wedding Shoot' },
      { key: 'includesLiveStreaming', label: 'Live Streaming' },
      { key: 'includesCrane', label: 'Professional Crane/Jib' },
      { key: 'includesLedWall', label: 'On-Site LED Wall' },
      { key: 'includesGimbal', label: 'Gimbal Stabilization' },
      { key: 'includesScriptWriting', label: 'Professional Scripting' },
      { key: 'includesProfessionalLights', label: 'Studio Lighting' },
      { key: 'includesColorGrading', label: 'Cinematic Color Grading' }
    ];

    flags.forEach(f => { if (pkg[f.key]) inclusions.push(f.label); });

    try {
      const delivs = typeof pkg.deliverables === 'string' ? JSON.parse(pkg.deliverables) : pkg.deliverables;
      if (Array.isArray(delivs)) inclusions.push(...delivs);

      const album = typeof pkg.albumDetails === 'string' ? JSON.parse(pkg.albumDetails) : pkg.albumDetails;
      const albumText = (album?.size) ? `${album.size} ${album.type} Album` : '';

      const mappedImages = (pkg.images && pkg.images.length > 0) ? pkg.images : [{ url: pkg.coverImage }];

      return {
        ...pkg,
        images: mappedImages,
        allInclusions: [...new Set(inclusions)],
        albumDisplay: albumText
      };
    } catch (e) {
      return {
        ...pkg,
        images: (pkg.images && pkg.images.length > 0) ? pkg.images : [{ url: pkg.coverImage }],
        allInclusions: inclusions,
        albumDisplay: ''
      };
    }
  }

  openLightbox(index: number): void {
    this.currentImageIndex.set(index);
    this.lightboxOpen.set(true);
  }

  closeLightbox(): void {
    this.lightboxOpen.set(false);
  }

  nextImage(): void {
    const images = this.package()?.images || [];
    if (images.length === 0) return;
    const nextIdx = (this.currentImageIndex() + 1) % images.length;
    this.currentImageIndex.set(nextIdx);
  }

  prevImage(): void {
    const images = this.package()?.images || [];
    if (images.length === 0) return;
    const prevIdx = (this.currentImageIndex() - 1 + images.length) % images.length;
    this.currentImageIndex.set(prevIdx);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvents(event: KeyboardEvent): void {
    if (!this.lightboxOpen()) return;
    if (event.key === 'Escape') this.closeLightbox();
    if (event.key === 'ArrowRight') this.nextImage();
    if (event.key === 'ArrowLeft') this.prevImage();
  }

  @HostListener('window:scroll', [])
  onWindowScroll(): void {
    if (this.isBrowser()) {
      const offset = window.scrollY > 400;
      if (this.showScroll() !== offset) { this.showScroll.set(offset); }
    }
  }

  scrollToTop(): void {
    if (this.isBrowser()) { window.scrollTo({ top: 0, behavior: 'smooth' }); }
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}