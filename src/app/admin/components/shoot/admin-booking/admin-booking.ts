import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MaterialModule } from '../../../../shared/material/material-module';
import { BookingService } from '../../../services/booking/booking';

export type BookingStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface Booking {
  id: number;
  status: BookingStatus;
  eventDate: string;
  eventLocation: string;
  specialRequirements?: string;
  user?: {
    name: string;
    email: string;
    phone: string;
  };
  package?: {
    title: string;
    price: number;
    coverImage: string;
  };
}

@Component({
  selector: 'app-admin-bookings',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule
  ],
  templateUrl: './admin-booking.html',
  styleUrls: ['./admin-booking.scss']
})
export class AdminBookingsComponent implements OnInit {
  private bookingService = inject(BookingService);
  private snackBar = inject(MatSnackBar);

  // --- Reactive State Management ---
  private _bookings = signal<Booking[]>([]);
  public isLoading = signal<boolean>(true);

  // Publicly exposed signals for the template
  public bookings = computed(() => this._bookings());
  public onlineCount = computed(() => this._bookings().length);

  public displayedColumns: string[] = ['client', 'package', 'event', 'status', 'actions'];

  ngOnInit(): void {
    this.loadAllBookings();
  }

  /**
   * Loads bookings from the server and sanitizes the data structure.
   */
  loadAllBookings(): void {
    this.isLoading.set(true);
    this.bookingService.getAllBookings().subscribe({
      next: (res) => {
        if (res.success && Array.isArray(res.data)) {
          const sanitized: Booking[] = res.data.map((b: any) => ({
            id: b.id,
            user: {
              name: b.user?.name || 'N/A',
              email: b.user?.email || 'N/A',
              phone: b.user?.phone || 'N/A'
            },
            package: {
              title: b.package?.title || 'Unknown Package',
              price: b.package?.price || 0,
              coverImage: b.package?.coverImage || ''
            },
            eventDate: b.eventDate,
            eventLocation: b.eventLocation,
            specialRequirements: b.specialRequirements || '',
            status: b.status as BookingStatus,
          }));

          // Newest first
          this._bookings.set(sanitized.sort((a, b) => b.id - a.id));
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        const errorMsg = err.error?.message || err.message || 'Failed to load bookings';
        this.snackBar.open(errorMsg, 'Close', { duration: 3000 });
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Updates booking status with robust optimistic UI updates and auto-rollback on failure.
   */
  updateStatus(id: number, status: BookingStatus): void {
    // Save previous state in case we need to roll back
    const previousBookings = this._bookings();

    // 1. Optimistic Update: Modify the UI instantly for snappy interaction
    this._bookings.update(list =>
      list.map(b => b.id === id ? { ...b, status } : b)
    );

    // 2. Dispatch network patch request to backend
    this.bookingService.updateBookingStatus(id, status).subscribe({
      next: (res) => {
        this.snackBar.open(`Booking #${id} successfully updated to ${status}`, 'Success', { duration: 2000 });
      },
      error: (err) => {
        // 3. Rollback: If server rejects request, revert UI state smoothly
        this._bookings.set(previousBookings);

        console.error('Status sync error:', err);
        const errorMsg = err.error?.message || err.message || 'Update failed';
        this.snackBar.open(`Failed to change status: ${errorMsg}`, 'Error', { duration: 3500 });
      }
    });
  }

  /**
   * Helper for template class binding
   */
  getStatusClass(status: string): string {
    return `status-${status?.toLowerCase() || 'pending'}`;
  }
}