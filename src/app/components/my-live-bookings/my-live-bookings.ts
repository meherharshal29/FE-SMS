import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MaterialModule } from '../../shared/material/material-module';
import { LiveService } from '../../services/live/live';
import { NgxUiLoaderService, NgxUiLoaderModule } from 'ngx-ui-loader';

@Component({
  selector: 'app-my-live-bookings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MaterialModule,
    RouterLink,
    NgxUiLoaderModule
  ],
  templateUrl: './my-live-bookings.html',
  styleUrls: ['./my-live-bookings.scss']
})
export class MyLiveBookingsComponent implements OnInit {
  bookings: any[] = [];
  isLoading = true;
  error = '';

  private liveService = inject(LiveService);
  private uiLoader = inject(NgxUiLoaderService);

  ngOnInit(): void {
    this.loadMyBookings();
  }

  loadMyBookings(): void {
    this.error = '';
    this.isLoading = true;
    this.uiLoader.start(); // Fire full screen block element

    this.liveService.getMyBookings().subscribe({
      next: (res) => {
        // Safe mapping architecture fallback parameters sequence loops
        if (res && res.success && Array.isArray(res.data)) {
          this.bookings = res.data;
        } else if (Array.isArray(res)) {
          this.bookings = res;
        } else if (res?.data) {
          this.bookings = Array.isArray(res.data) ? res.data : [];
        } else {
          this.bookings = [];
        }
        this.isLoading = false;
        this.uiLoader.stop(); // Clear overlay interceptor blocks instantly
      },
      error: (err) => {
        console.error('Error fetching personalized history logs:', err);
        this.error = 'Failed to load your active live streaming bookings. Please try again later.';
        this.isLoading = false;
        this.uiLoader.stop(); // Stop operational blockers gracefully
      }
    });
  }

  trackByBooking(index: number, booking: any): any {
    return booking.id ?? index;
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return 'Date Not Scheduled';
    try {
      return new Date(dateStr).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch (e) {
      return dateStr;
    }
  }
}