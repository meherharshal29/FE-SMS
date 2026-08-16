import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LiveBooking, LiveService } from '../../../services/live/live'; // Path adjusted to your feature tree
import { MaterialModule } from '../../../../shared/material/material-module';

@Component({
  selector: 'app-view-live-package-booking',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MaterialModule
  ],
  templateUrl: './view-live-package-booking.html',
  styleUrl: './view-live-package-booking.scss',
})
export class ViewLivePackageBooking implements OnInit {
  bookings: LiveBooking[] = [];
  isLoading = false;
  feedbackMessage = '';
  isError = false;

  constructor(private liveService: LiveService) { }

  ngOnInit(): void {
    this.fetchMasterBookingsLedger();
  }

  fetchMasterBookingsLedger(): void {
    this.isLoading = true;
    this.liveService.getAllBookings().subscribe({
      next: (data: LiveBooking[]) => {
        // Safe mapping to fallback empty arrays if backend returns loose properties
        this.bookings = Array.isArray(data) ? data : [];
        this.isLoading = false;
      },
      error: (err) => {
        this.triggerFeedbackMessage('Failed to read live package bookings from administrative ledger records.', true);
        this.isLoading = false;
        console.error(err);
      }
    });
  }

  acceptBooking(booking: LiveBooking): void {
    if (!booking.id) return;

    this.liveService.confirmBooking(booking.id).subscribe({
      next: () => {
        booking.status = 'confirmed';
        this.triggerFeedbackMessage(`Booking application #${booking.id} verified and confirmed successfully.`);
      },
      error: (err) => {
        this.triggerFeedbackMessage('Failed to modify transaction registry state to confirmed.', true);
        console.error(err);
      }
    });
  }

  rejectBooking(booking: LiveBooking): void {
    if (!booking.id || !confirm(`Are you sure you want to deny booking reference #${booking.id}?`)) return;

    this.liveService.rejectBooking(booking.id).subscribe({
      next: () => {
        booking.status = 'rejected';
        this.triggerFeedbackMessage(`Booking reference #${booking.id} marked explicitly as rejected.`);
      },
      error: (err) => {
        this.triggerFeedbackMessage('Failed to record state transition mapping target values.', true);
        console.error(err);
      }
    });
  }

  private triggerFeedbackMessage(msg: string, error = false): void {
    this.feedbackMessage = msg;
    this.isError = error;
    setTimeout(() => {
      this.feedbackMessage = '';
      this.isError = false;
    }, 4000);
  }
}