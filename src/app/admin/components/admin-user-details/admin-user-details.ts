import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { AdminUserDetailsService } from '../../services/admin-user-details/admin-user-details';
import { MaterialModule } from '../../../shared/material/material-module';

export interface Order {
  id: number;
  totalPrice: number;
  status: string;
  rentalStartDate: string;
  rentalEndDate: string;
  paymentMethod: string;
  Camera?: {
    name: string;
    brand: string;
    images: Array<{ url: string }>;
  };
}

export interface Booking {
  id: number;
  status: string;
  eventDate: string;
  eventLocation: string;
  package?: {
    title: string;
    price: number;
    coverImage: string;
  };
}

@Component({
  selector: 'app-admin-user-details',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule,
    RouterModule
  ],
  templateUrl: './admin-user-details.html',
  styleUrl: './admin-user-details.scss'
})
export class AdminUserDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private detailsService = inject(AdminUserDetailsService);

  // --- Reactive State Management ---
  public userData = signal<any>(null);
  public userBookings = signal<Booking[]>([]);
  public isLoading = signal<boolean>(true);

  // --- Financial Metrics (Auto-calculated via Computed Signals) ---

  /** Calculates total spent on valid Gear Rentals */
  public totalGearSpend = computed(() => {
    const orders: Order[] = this.userData()?.orderHistory || [];
    return orders
      .filter(o => o.status && o.status.toLowerCase() !== 'cancelled')
      .reduce((acc: number, o: Order) => acc + Number(o.totalPrice || 0), 0);
  });

  /** Calculates total spent on valid Shoot Packages */
  public totalShootSpend = computed(() => {
    const bookings: Booking[] = this.userBookings().length > 0
      ? this.userBookings()
      : (this.userData()?.bookingHistory || []);

    return bookings
      .filter((b: Booking) => b.status && b.status.toLowerCase() !== 'cancelled')
      .reduce((acc: number, b: Booking) => acc + Number(b.package?.price || 0), 0);
  });

  /** Aggregated total customer value */
  public lifetimeRevenue = computed(() => this.totalGearSpend() + this.totalShootSpend());

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const userId = params.get('id');
      if (userId) {
        this.loadAllUserData(userId);
      }
    });
  }

  /**
   * Orchestrates parallel retrieval of the profile ledger and linked transaction lists
   */
  public loadAllUserData(id: string): void {
    this.isLoading.set(true);

    this.detailsService.getUserFullDetails(id).subscribe({
      next: (res) => {
        if (res?.success && res.data) {
          this.userData.set(res.data);

          // Hydrate deep array structures if available in context
          if (res.data.bookingHistory) {
            this.userBookings.set(res.data.bookingHistory);
          } else {
            this.loadParticularUserPackages(id);
          }
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error fetching comprehensive user aggregate records:', err);
        this.isLoading.set(false);
      }
    });
  }

  private loadParticularUserPackages(userId: string): void {
    this.detailsService.getUserBookings(userId).subscribe({
      next: (res) => {
        if (res?.success && res.data) {
          this.userBookings.set(res.data);
        }
      },
      error: (err) => console.error('Error isolating package allocations:', err)
    });
  }

  /**
   * Standardizes conditional visual dynamic tracking metrics for visual rows
   */
  public getStatusBadgeClass(status: string): string {
    const s = status?.toLowerCase() || '';
    if (s.includes('confirm') || s.includes('complet')) {
      return 'bg-success-subtle text-success border-success-subtle';
    } else if (s.includes('pend') || s.includes('process')) {
      return 'bg-warning-subtle text-warning border-warning-subtle';
    } else if (s.includes('cancel') || s.includes('fail')) {
      return 'bg-danger-subtle text-danger border-danger-subtle';
    }
    return 'bg-secondary-subtle text-secondary border-secondary-subtle';
  }

  /**
   * Generates initials safely from varying name combinations
   */
  public getInitials(): string {
    const name = this.userData()?.profile?.name;  
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/);
    return parts.length >= 2
      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      : parts[0][0].toUpperCase();
  }
}