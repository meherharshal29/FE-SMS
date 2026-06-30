import { Component, OnInit, inject, signal, OnDestroy } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { RouterModule, Router, NavigationStart } from '@angular/router';
import { Subscription } from 'rxjs';
import { NgxUiLoaderModule, NgxUiLoaderService } from 'ngx-ui-loader';
import { ToastrService } from 'ngx-toastr';
import { Camera, CameraService, Category } from '../../services/camera/camera';
import { CartService } from '../../services/cart/cart';
import { AuthService } from '../../auth/services/auth';
import { FloatingActionsComponent } from "../floating-actions/floating-actions";

interface RentalItem extends Camera {
  isWishlisted: any;
  discount?: number;
  original_price?: number;
  avgRating?: number;
  totalReviews?: number;
}

@Component({
  selector: 'app-rental',
  standalone: true,
  imports: [CommonModule, DecimalPipe, RouterModule, NgxUiLoaderModule, FloatingActionsComponent],
  templateUrl: './rental.html',
  styleUrl: './rental.scss'
})
export class RentalComponent implements OnInit, OnDestroy {
  // --- Dependency Injection ---
  private cameraService = inject(CameraService);
  private cartService = inject(CartService);
  private authService = inject(AuthService);
  private loader = inject(NgxUiLoaderService);
  private toastr = inject(ToastrService);
  private router = inject(Router);

  // --- Subscriptions ---
  private routerSub!: Subscription;

  // --- Reactive State (Signals) ---
  rentals = signal<RentalItem[]>([]);
  categories = signal<Category[]>([]);
  selectedCategory = signal<number | null>(null);
  isLoading = signal<boolean>(true);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.fetchCategories();
    this.fetchData();

    this.routerSub = this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        this.loader.stopAll();
      }
    });
  }

  ngOnDestroy(): void {
    if (this.routerSub) {
      this.routerSub.unsubscribe();
    }
  }

  fetchCategories(): void {
    this.cameraService.getCategories().subscribe({
      next: (res) => {
        if (res.success) {
          this.categories.set(res.data);
        }
      },
      error: (err) => console.error('Category load failed:', err)
    });
  }

  fetchData(categoryId: number | null = null): void {
    this.isLoading.set(true);
    this.selectedCategory.set(categoryId);

    const filters = categoryId ? { categoryId } : {};

    this.cameraService.getAllCameras(filters).subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          // ✅ Explicit mapping verifies each gear item gets an assigned path before array slicing operations execute
          const processedGear = response.data.map((item: any) => {
            if (!item.displayImage && item.images && item.images.length > 0) {
              const primary = item.images.find((i: any) => i.isPrimary);
              item.displayImage = primary ? primary.url : item.images[0].url;
            }
            return item as RentalItem;
          });

          const latestGear = processedGear.slice(0, 10);
          this.rentals.set(latestGear);
          this.error.set(null);
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Fetch gear failed:', err);
        this.error.set('Failed to load gear.');
        this.isLoading.set(false);
        this.toastr.error('Could not fetch rental items', 'Network Error');
      }
    });
  }

  onAddToCart(event: Event, item: RentalItem): void {
    event.stopPropagation();

    if (!this.authService.isLoggedIn()) {
      this.toastr.warning('Please login or create an account to add items to your cart.', 'Authentication Required');
      this.router.navigate(['/auth/login']);
      return;
    }

    this.loader.start();

    this.cartService.addToCart(item.id, 1).subscribe({
      next: () => {
        this.loader.start();
        this.loader.stop();
        this.toastr.success(`${item.name} added to cart!`, 'Success');
      },
      error: (err) => {
        this.loader.stop();
        console.error('Add to cart failed:', err);
        this.toastr.error('Failed to add item to cart', 'Error');
      }
    });
  }

  onWishlist(event: Event, item: RentalItem): void {
    event.stopPropagation();
    this.toastr.info('Saved to your wishlist!', item.name);
  }
}