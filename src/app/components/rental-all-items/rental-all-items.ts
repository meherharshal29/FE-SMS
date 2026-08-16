import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NgxUiLoaderModule, NgxUiLoaderService } from 'ngx-ui-loader';
import { ToastrService } from 'ngx-toastr';

import { Camera, CameraService, Category } from '../../services/camera/camera';
import { CartService } from '../../services/cart/cart';
import { AuthService } from '../../auth/services/auth';
import { FloatingActionsComponent } from "../floating-actions/floating-actions";
import { Footer } from "../../common/footer/footer";

interface RentalItem extends Camera {
  displayImage?: string;
  discount?: number;
  original_price?: number;
}

@Component({
  selector: 'app-rental-all-items',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, NgxUiLoaderModule, FloatingActionsComponent, Footer],
  templateUrl: './rental-all-items.html',
  styleUrl: './rental-all-items.scss'
})
export class RentalAllItemsComponent implements OnInit {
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
  searchTerm = signal<string>('');

  // Computed filtered rentals (fast & reactive)
  filteredRentals = computed(() => {
    const allItems = this.rentals();
    const term = this.searchTerm().toLowerCase().trim();
    const catId = this.selectedCategory();

    return allItems.filter(item => {
      const matchesSearch = !term ||
        item.name?.toLowerCase().includes(term) ||
        item.brand?.toLowerCase().includes(term) ||
        (item.description && item.description.toLowerCase().includes(term));

      const matchesCategory = catId === null || item.categoryId === catId;

      return matchesSearch && matchesCategory;
    });
  });

  ngOnInit(): void {
    this.fetchCategories();
    this.loadGear(null);
  }

  fetchCategories(): void {
    this.cameraService.getCategories().subscribe({
      next: (res) => this.categories.set(res?.data || []),
      error: (err) => console.error('Failed to load categories', err)
    });
  }

  loadGear(categoryId: number | null = null): void {
    this.isLoading.set(true);
    this.selectedCategory.set(categoryId);

    const filters = categoryId ? { categoryId } : {};

    this.cameraService.getAllCameras(filters).subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          const processed = response.data.map((item: any) => {
            if (!item.displayImage && item.images?.length > 0) {
              const primary = item.images.find((img: any) => img.isPrimary);
              item.displayImage = primary?.url || item.images[0].url;
            }
            return item as RentalItem;
          });

          this.rentals.set(processed);
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error(err);
        this.isLoading.set(false);
        this.toastr.error('Failed to load rental items');
      }
    });
  }

  onSearchInput(): void {
    // Reactive search via computed signal
  }

  clearSearch(): void {
    this.searchTerm.set('');
  }

  clearAll(): void {
    this.searchTerm.set('');
    this.loadGear(null);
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
        this.toastr.error('Failed to add item to cart');
      }
    });
  }
}