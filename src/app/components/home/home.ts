import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  PLATFORM_ID,
  signal,
  computed,
  HostListener,
  afterNextRender
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

// Services
import { Package, PackageService } from '../../services/package/package';
import { RentalComponent } from '../rental/rental';
import { WeddingPackage } from '../wedding-package/wedding-package';
import { UserReviewService } from '../../services/review/user-review';
import { OwnerCarouselComponent } from '../owner-carousel/owner-carousel';
import { HeroComponent } from '../hero/hero';
import { RequestCallModalComponent } from '../request-call-model/request-call-model';
import { AuthService } from '../../auth/services/auth';
import { Footer } from "../../common/footer/footer";
import { ReviewsComponent } from "../review/review";
import { Product } from "../product/product";
import { PromoComponent } from "../promo/promo";
import { FloatingActionsComponent } from "../floating-actions/floating-actions";

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatDialogModule,
    HeroComponent,
    RentalComponent,
    WeddingPackage,
    Footer,
    Product,
    ReviewsComponent,
    PromoComponent,
    FloatingActionsComponent
],
  templateUrl: './home.html',
  styleUrls: ['./home.scss']
})
export class HomeComponent implements OnInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);
  private packageService = inject(PackageService);
  private auth = inject(AuthService);
  private meta = inject(Meta);
  private title = inject(Title);
  private dialog = inject(MatDialog);
  private router = inject(Router);

  // --- UI States ---
  showScroll = signal(false);
  isBrowser = signal(false);

  // --- Data Signals ---
  allPackages = signal<Package[]>([]);
  visiblePackageCount = signal(4);

  // --- Suggestion Timer ---
  private callRequestTimer: any;
  private readonly CALL_PROMPT_KEY = 'call_request_suggested';

  // --- Computed States ---
  displayPackages = computed(() => this.allPackages().slice(0, this.visiblePackageCount()));

  constructor() {
    this.isBrowser.set(isPlatformBrowser(this.platformId));

    afterNextRender(() => {
      this.onWindowScroll();
    });
  }

  ngOnInit(): void {
    this.setSEO();
    // this.loadPackages();

    if (this.isBrowser()) {
      // this.initCallRequestSuggestion();
    }
  }

  // private initCallRequestSuggestion(): void {
  //   const hasBeenSuggested = localStorage.getItem(this.CALL_PROMPT_KEY);
  //   if (!hasBeenSuggested) {
  //     this.callRequestTimer = setTimeout(() => {
  //       this.openCallRequestModal();
  //     }, 20000);
  //   }
  // }

  // private openCallRequestModal(): void {
  //   if (!this.router.url.includes('/auth')) {
  //     this.dialog.open(RequestCallModalComponent, {
  //       width: '450px',
  //       maxWidth: '95vw',
  //       panelClass: 'call-request-popup'
  //     });
  //     localStorage.setItem(this.CALL_PROMPT_KEY, 'true');
  //   }
  // }
  private setSEO(): void {

    this.title.setTitle(
      'SMART MEDIA SOLUTION'
    );

    this.meta.updateTag({
      name: 'description',
      content:
        'SMART MEDIA SOLUTION offers professional Wedding Photography, Cinematic Videography, Pre-Wedding Shoots, Live Event Streaming, Drone Shoots, Birthday & Corporate Event Coverage, Studio Services, and Premium Camera Rentals.'
    });

    this.meta.updateTag({
      name: 'keywords',
      content:
        'SMART MEDIA SOLUTION, Wedding Photography, Wedding Videography, Live Streaming, Live Events, Camera Rental, DSLR Rental, Lens Rental, Drone Shoot, Pre Wedding Shoot, Event Photography, Corporate Events, Birthday Photography, Studio Photography, Cinematic Wedding Films'
    });

    if (this.isBrowser()) {
      this.addStructuredData();
    }
  }
  private addStructuredData(): void {
    const schema = {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "name": "SMART MEDIA SOLUTION",
      "url": window.location.origin,
      "telephone": "+918668510184",
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(schema);
    document.head.appendChild(script);
  }

  // loadPackages(): void {
  //   this.packageService.getActivePackages('All').subscribe({
  //     next: (res: any) => {
  //       const data = Array.isArray(res) ? res : (res.data || []);
  //       this.allPackages.set(data);
  //     },
  //     error: (err) => console.error('Package Load Error:', err)
  //   });
  // }

  @HostListener('window:scroll', [])
  onWindowScroll(): void {
    if (this.isBrowser()) {
      const shouldShow = window.scrollY > 500;
      if (this.showScroll() !== shouldShow) {
        this.showScroll.set(shouldShow);
      }
    }
  }

  scrollToTop(): void {
    if (this.isBrowser()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  ngOnDestroy(): void {
    if (this.callRequestTimer) {
      clearTimeout(this.callRequestTimer);
    }
  }
}