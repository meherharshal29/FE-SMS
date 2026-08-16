import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms'; // ← Added for ngModel
import { NgxUiLoaderModule, NgxUiLoaderService } from 'ngx-ui-loader';
import { ToastrService } from 'ngx-toastr';

import { Camera, CameraService, Category } from '../../services/camera/camera';
import { CartService } from '../../services/cart/cart';
import { AuthService } from '../../auth/services/auth';

interface RentalItem extends Camera {
  displayImage?: string;
  discount?: number;
  original_price?: number;
}

@Component({
  selector: 'app-rental',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, NgxUiLoaderModule],
  templateUrl: './rental.html',
  styleUrl: './rental.scss'
})
export class RentalComponent implements OnInit {
  private cameraService = inject(CameraService);
  private cartService = inject(CartService);
  private authService = inject(AuthService);
  private loader = inject(NgxUiLoaderService);
  private toastr = inject(ToastrService);

  // Signals
  rentals = signal<RentalItem[]>([]);
  categories = signal<Category[]>([]);
  selectedCategory = signal<number | null>(null);
  isLoading = signal<boolean>(true);
  error = signal<string | null>(null);
  searchTerm = signal<string>('');

  // Computed filtered list (very fast)
  filteredRentals = computed(() => {
    const all = this.rentals();
    const term = this.searchTerm().toLowerCase().trim();
    const catId = this.selectedCategory();

    return all.filter(item => {
      const matchesSearch = !term ||
        item.name?.toLowerCase().includes(term) ||
        item.brand?.toLowerCase().includes(term) ||
        item.description?.toLowerCase().includes(term);

      const matchesCategory = catId === null || item.categoryId === catId;

      return matchesSearch && matchesCategory;
    });
  });

  ngOnInit(): void {
    this.fetchCategories();
    this.fetchData();
  }

  fetchCategories(): void {
    this.cameraService.getCategories().subscribe({
      next: (res) => this.categories.set(res?.data || []),
      error: () => console.error('Failed to load categories')
    });
  }

  fetchData(categoryId: number | null = null): void {
    this.isLoading.set(true);
    this.selectedCategory.set(categoryId);

    const filters = categoryId ? { categoryId } : {};

    this.cameraService.getAllCameras(filters).subscribe({
      next: (response: any) => {
        if (response.success) {
          const processed = response.data.map((item: any) => {
            if (!item.displayImage && item.images?.length) {
              const primary = item.images.find((i: any) => i.isPrimary);
              item.displayImage = primary?.url || item.images[0].url;
            }
            return item as RentalItem;
          });

          this.rentals.set(processed.slice(0, 20)); // Adjust limit as needed
          this.error.set(null);
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load gear.');
        this.isLoading.set(false);
        this.toastr.error('Could not fetch rental items');
      }
    });
  }

  onSearchInput(): void {
    // Live search - very fast thanks to signals + computed
  }

  clearSearch(): void {
    this.searchTerm.set('');
  }

  onAddToCart(event: Event, item: RentalItem): void {
    event.stopPropagation();
    if (!this.authService.isLoggedIn()) {
      this.toastr.warning('Please login to add items to cart');
      return;
    }

    this.loader.start();
    this.cartService.addToCart(item.id, 1).subscribe({
      next: () => {
        this.loader.stop();
        this.toastr.success(`${item.name} added to cart!`);
      },
      error: () => {
        this.loader.stop();
        this.toastr.error('Failed to add to cart');
      }
    });
  }
}