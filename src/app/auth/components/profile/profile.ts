import { Component, OnInit, inject, PLATFORM_ID, computed, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser, DatePipe, TitleCasePipe } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Order, OrderService } from '../../../services/order/order';
import { AuthService } from '../../services/auth';
import { ToastrService } from 'ngx-toastr';
import { Booking, BookingService } from '../../services/booking';
import { Footer } from "../../../common/footer/footer";

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  accountStatus?: string;
  createdAt?: string;
  role?: string;
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterModule, Footer],
  templateUrl: './profile.html',
  styleUrls: ['./profile.scss']
})
export class ProfileComponent implements OnInit {
  private authService = inject(AuthService);
  private orderService = inject(OrderService);
  private bookingService = inject(BookingService);
  private toast = inject(ToastrService);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  // Reactive State
  user = computed(() => this.authService.currentUser() as User | null);
  orders = signal<Order[]>([]);
  bookings = signal<Booking[]>([]);
  isLoading = signal<boolean>(true);

  // Order Modal
  selectedOrder = signal<Order | null>(null);
  isOrderModalOpen = signal<boolean>(false);

  // Live IST Clock
  currentIST = signal<string>('');

  // Derived Stats
  confirmedRentalsCount = computed(() =>
    this.orders().filter(o => ['confirmed', 'shipped', 'delivered'].includes(o.status.toLowerCase())).length
  );

  confirmedShootsCount = computed(() =>
    this.bookings().filter(b => ['confirmed', 'completed', 'delivered'].includes(b.status.toLowerCase())).length
  );

  totalExpenditure = computed(() => {
    const gearTotal = this.orders()
      .filter(o => !['cancelled', 'cancel'].includes(o.status.toLowerCase()))
      .reduce((acc, o) => acc + Number(o.totalPrice || 0), 0);

    const shootTotal = this.bookings()
      .filter(b => !['cancelled', 'cancel'].includes(b.status.toLowerCase()))
      .reduce((acc, b) => acc + Number(b.package?.price || 0), 0);

    return gearTotal + shootTotal;
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadDashboardData();
      this.startLiveClock();
    }
  }

  private startLiveClock(): void {
    this.updateISTTime();
    setInterval(() => this.updateISTTime(), 60000); // Update every minute
  }

  private updateISTTime(): void {
    const now = new Date();
    this.currentIST.set(
      now.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      })
    );
  }

  loadDashboardData(): void {
    this.isLoading.set(true);
    this.authService.syncProfile().subscribe({
      next: (res) => {
        if (res?.success) {
          this.fetchUserOrders();
          this.fetchUserBookings();
        } else {
          this.isLoading.set(false);
        }
      },
      error: (err) => {
        this.isLoading.set(false);
        if (err.status === 401) this.toast.error('Session expired.');
      }
    });
  }

  fetchUserOrders(): void {
    this.orderService.getMyOrders().subscribe({
      next: (data) => this.orders.set(Array.isArray(data) ? data : []),
      error: () => this.toast.error('Could not load gear rentals')
    });
  }

  fetchUserBookings(): void {
    this.bookingService.getMyBookings().subscribe({
      next: (res) => {
        const shoots = res?.data || (Array.isArray(res) ? res : []);
        this.bookings.set(shoots);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  // Order Modal Methods
  viewOrderDetails(order: Order): void {
    this.selectedOrder.set(order);
    this.isOrderModalOpen.set(true);
  }

  closeOrderModal(): void {
    this.isOrderModalOpen.set(false);
    this.selectedOrder.set(null);
  }

  cancelOrder(orderId: number): void {
    if (!confirm('Are you sure you want to cancel this order?')) return;

    this.orderService.cancelOrder(orderId).subscribe({
      next: (res) => {
        if (res.success) {
          this.toast.success('Order cancelled successfully');
          this.fetchUserOrders();
          this.closeOrderModal();
        }
      },
      error: (err) => this.toast.error(err?.error?.message || 'Failed to cancel order')
    });
  }

  // Time Helpers
  formatIST(dateStr: string | null, format: string = 'medium'): string {
    if (!dateStr) return 'N/A';
    return new DatePipe('en-IN').transform(dateStr, format, 'Asia/Kolkata') || 'N/A';
  }

  getTimeElapsed(startDate: string | null): string {
    if (!startDate) return '';
    const start = new Date(startDate);
    const now = new Date();
    const diffMs = now.getTime() - start.getTime();

    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (hours >= 24) {
      const days = Math.floor(hours / 24);
      return `${days}d ${hours % 24}h ago`;
    }
    return `${hours}h ${minutes}m ago`;
  }

  getInitials(): string {
    const name = this.user()?.name;
    if (!name) return 'U';
    const parts = name.trim().split(' ').filter(p => p.length > 0);
    return parts.length === 1
      ? parts[0][0].toUpperCase()
      : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  getStatusClass(status: string | undefined): string {
    if (!status) return 'status-default';
    const s = status.toLowerCase();
    const map: Record<string, string> = {
      'pending': 'status-pending',
      'confirmed': 'status-confirmed',
      'completed': 'status-confirmed',
      'delivered': 'status-delivered',
      'shipped': 'status-shipped',
      'cancelled': 'status-cancelled',
      'cancel': 'status-cancelled',
      'returned': 'status-cancelled'
    };
    return map[s] || 'status-default';
  }

  logout(): void {
    this.authService.logout();
    setTimeout(() => {
      this.toast.success('Logged out successfully');
      this.router.navigate(['/auth/login']);
    }, 2000);
  }
}