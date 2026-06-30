import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  signal,
  computed,
  HostListener,
  PLATFORM_ID
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserReview, UserReviewService } from '../../services/review/user-review';

@Component({
  selector: 'app-reviews',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './review.html',
  styleUrl: './review.scss'
})
export class ReviewsComponent implements OnInit, OnDestroy {
  private reviewService = inject(UserReviewService);
  private platformId = inject(PLATFORM_ID);

  // --- Reactive States Engine ---
  reviews = signal<any[]>([]);
  currentIndex = signal(0);
  isMobile = signal(false);
  isSubmitting = signal(false);

  newReview: UserReview = { rating: 5, comment: '', referenceId: 0, type: 'general' };

  private slideInterval: any;

  // --- Dynamic Viewport Computing Layers ---
  visibleReviews = computed(() => {
    const all = this.reviews();
    if (all.length === 0) return [];

    const i = this.currentIndex();
    const mobile = this.isMobile();

    if (mobile) {
      return [all[i % all.length]];
    } else {
      // If there is only 1 item in database array, return it safely without duplicate printing
      if (all.length === 1) return [all[0]];
      return [all[i % all.length], all[(i + 1) % all.length]];
    }
  });

  // Calculates structural pagination mapping boundaries dynamically
  get dotsArray(): number[] {
    const total = this.reviews().length;
    if (total === 0) return [];
    return Array.from({ length: this.isMobile() ? total : Math.max(1, total - 1) }, (_, i) => i);
  }

  ngOnInit() {
    this.loadPublicTestimonials();
    if (isPlatformBrowser(this.platformId)) {
      this.checkScreenSize();
      this.startAutoScroll();
    }
  }

  // --- Backend Interaction Layer Pipeline ---
  loadPublicTestimonials() {
    this.reviewService.getReviewsByItem(0, 'general').subscribe({
      next: (res) => {
        if (res?.success && Array.isArray(res.data)) {
          this.reviews.set(res.data.map((r: any) => ({
            id: r.id,
            text: r.comment || r.text,
            author: r.author?.name || r.userName || 'Valued Client',
            role: r.author?.role || 'Verified Customer',
            initial: (r.author?.name || r.userName || 'V').charAt(0).toUpperCase(),
            color: r.color || this.getAvatarColor(r.author?.name || r.userName || 'Valued Client'),
            rating: r.rating || 5
          })));
        }
      },
      error: (err) => console.error('Error fetching backend comments:', err)
    });
  }

  submitReview() {
    if (!this.newReview.comment.trim()) return;
    this.isSubmitting.set(true);
    this.stopAutoScroll();

    this.reviewService.addReview(this.newReview).subscribe({
      next: (res) => {
        this.newReview.comment = '';
        this.newReview.rating = 5;
        this.currentIndex.set(0);
        this.loadPublicTestimonials();
        this.isSubmitting.set(false);
        this.startAutoScroll();
      },
      error: (err) => {
        console.error('Error submitting feedback:', err);
        this.isSubmitting.set(false);
        this.startAutoScroll();
      }
    });
  }

  // --- Automation Slider Logic Controls Engine ---
  startAutoScroll() {
    if (!isPlatformBrowser(this.platformId)) return;
    this.stopAutoScroll();
    this.slideInterval = setInterval(() => {
      this.next();
    }, 5000); // Transitions automatically forward every 5 seconds
  }

  stopAutoScroll() {
    if (this.slideInterval) {
      clearInterval(this.slideInterval);
    }
  }

  next() {
    const total = this.reviews().length;
    if (!total) return;
    const limit = this.isMobile() ? total : total - 1;
    this.currentIndex.update(v => (v + 1) >= (limit > 0 ? limit : total) ? 0 : v + 1);
  }

  prev() {
    const total = this.reviews().length;
    if (!total) return;
    const limit = this.isMobile() ? total : total - 1;
    this.currentIndex.update(v => (v - 1 < 0) ? (limit > 0 ? limit - 1 : 0) : v - 1);
  }

  setSlide(i: number) {
    this.currentIndex.set(i);
    this.startAutoScroll();
  }

  setRating(s: number) {
    this.newReview.rating = s;
  }

  // --- Platform Bounds Optimization Adjusters ---
  getAvatarColor(name: string): string {
    const colors = ['#E0E7FF', '#FCE7F3', '#DCFCE7', '#FEF3C7', '#F3E8FF', '#FFEDD5'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  }

  @HostListener('window:resize')
  onResize() {
    if (isPlatformBrowser(this.platformId)) {
      this.checkScreenSize();
    }
  }

  checkScreenSize() {
    if (isPlatformBrowser(this.platformId)) {
      this.isMobile.set(window.innerWidth < 992);
    }
  }

  ngOnDestroy() {
    this.stopAutoScroll();
  }
}