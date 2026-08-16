import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin, finalize, catchError, of } from 'rxjs';

// UI
import { NgxUiLoaderService, NgxUiLoaderModule } from 'ngx-ui-loader';
import { ToastrService } from 'ngx-toastr';
import { Component, OnInit, inject, DestroyRef, PLATFORM_ID, signal, computed } from '@angular/core';
import { MaterialModule } from '../../../shared/material/material-module';
import { Booking, BookingService } from '../../../services/booking/booking';
import { Footer } from "../../../common/footer/footer";
import { Order, OrderService } from '../../../services/order/order';
import { LiveService } from '../../../services/live/live'; // Imported Live service channel

@Component({
  selector: 'app-order-history',
  standalone: true,
  imports: [CommonModule, RouterModule, MaterialModule, NgxUiLoaderModule, Footer],
  templateUrl: './order-history.html',
  styleUrl: './order-history.scss',
})
export class OrderHistory implements OnInit {
  private orderService = inject(OrderService);
  private bookingService = inject(BookingService);
  private liveService = inject(LiveService); // Injected Live service provider
  private loader = inject(NgxUiLoaderService);
  private toastr = inject(ToastrService);
  private destroyRef = inject(DestroyRef);
  private platformId = inject(PLATFORM_ID);

  // --- State Signals ---
  orders = signal<Order[]>([]);
  bookings = signal<Booking[]>([]);
  liveBookings = signal<any[]>([]); // New dedicated state store for live package tracking records
  isLoading = signal<boolean>(false);

  // --- Computed Stats (Aggregating all 3 channels cleanly) ---
  totalSpent = computed(() => {
    const gearTotal = this.orders()
      .filter(o => ['delivered', 'confirmed', 'shipped', 'completed', 'returned'].includes(o.status?.toLowerCase()))
      .reduce((sum, o) => sum + Number(o.totalPrice || 0), 0);

    const shootTotal = this.bookings()
      .filter(b => ['confirmed', 'completed'].includes(b.status?.toLowerCase()))
      .reduce((sum, b) => sum + Number(b.package?.price || 0), 0);

    const liveTotal = this.liveBookings()
      .filter(l => ['confirmed', 'completed'].includes(l.status?.toLowerCase()))
      .reduce((sum, l) => sum + Number(l.totalPrice || 0), 0);

    return gearTotal + shootTotal + liveTotal;
  });

  pendingPayments = computed(() => {
    const gearPending = this.orders()
      .filter(o => o.status?.toLowerCase() === 'pending')
      .reduce((sum, o) => sum + Number(o.totalPrice || 0), 0);

    const shootPending = this.bookings()
      .filter(b => b.status?.toLowerCase() === 'pending')
      .reduce((sum, b) => sum + Number(b.package?.price || 0), 0);

    const livePending = this.liveBookings()
      .filter(l => l.status?.toLowerCase() === 'pending' || !l.status)
      .reduce((sum, l) => sum + Number(l.totalPrice || 0), 0);

    return gearPending + shootPending + livePending;
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadAllFinancialData();
    }
  }

  /**
   * Synchronizes datasets concurrently from Gear Orders, Photography Shoots, and Live Package Bookings
   */
  loadAllFinancialData(): void {
    this.isLoading.set(true);
    this.loader.start();

    forkJoin({
      gear: this.orderService.getMyOrders().pipe(catchError(() => of([]))),
      shoots: this.bookingService.getMyBookings().pipe(catchError(() => of({ data: [] }))),
      live: this.liveService.getMyBookings().pipe(catchError(() => of([]))) // Dynamic endpoint injection
    }).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => {
        this.isLoading.set(false);
        this.loader.stop();
      })
    ).subscribe({
      next: (res) => {
        // Data Normalization Matrix
        const gearData = Array.isArray(res.gear) ? res.gear : [];
        const shootsData = res.shoots?.data || (Array.isArray(res.shoots) ? res.shoots : []);
        const liveData = Array.isArray(res.live) ? res.live : (res.live?.data || []);

        this.orders.set(gearData);
        this.bookings.set(shootsData);
        this.liveBookings.set(liveData);
      },
      error: (err) => {
        this.toastr.error('Failed to sync unified financial records.');
        console.error('Financial sync error:', err);
      }
    });
  }

  /**
   * UI HELPER: Maps status strings to CSS classes
   */
  getStatusClass(status: string | undefined): string {
    if (!status) return 'status-badge badge-secondary-soft-override';

    const s = status.toLowerCase();
    const successList = ['confirmed', 'shipped', 'delivered', 'completed', 'returned'];

    if (successList.includes(s)) return 'status-badge badge-success-soft-override';
    if (s === 'pending') return 'status-badge badge-warning-soft-override';
    if (s === 'cancelled' || s === 'cancel' || s === 'rejected') return 'status-badge badge-danger-soft-override';

    return 'status-badge badge-secondary-soft-override';
  }

  /**
   * UI HELPER: Maps payment method to icons
   */
  getPaymentIcon(method: string | undefined): string {
    const m = method?.toLowerCase() || '';
    switch (m) {
      case 'cod': return 'bi-cash-stack';
      case 'upi': return 'bi-qr-code-scan';
      case 'card': return 'bi-credit-card';
      case 'net_banking':
      case 'netbanking': return 'bi-bank';
      default: return 'bi-wallet2';
    }
  }

  /**
   * UI HELPER: Maps payment method to labels
   */
  getPaymentLabel(method: string | undefined): string {
    const m = method?.toLowerCase() || '';
    if (m === 'cod') return 'Cash';
    if (m === 'net_banking' || m === 'netbanking') return 'Net Banking';
    return m ? m.toUpperCase().replace('_', ' ') : 'ONLINE';
  }

  /**
   * UI HELPER: Safe retrieval of Camera Image to avoid null pointer errors
   */
  getGearThumbnail(order: Order): string {
    return order?.Camera?.images?.[0]?.url || 'assets/no-camera.png';
  }
}

function isPlatformBrowser(platformId: Object): boolean {
  return typeof window !== 'undefined' && platformId != null;
}
