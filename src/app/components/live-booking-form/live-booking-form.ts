import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MaterialModule } from '../../shared/material/material-module';
import { LiveService } from '../../services/live/live';
import { AuthService } from '../../auth/services/auth';
import { NgxUiLoaderService, NgxUiLoaderModule } from 'ngx-ui-loader';

@Component({
  selector: 'app-live-booking-form',
  standalone: true,
  imports: [CommonModule, FormsModule, MaterialModule, NgxUiLoaderModule],
  templateUrl: './live-booking-form.html',
  styleUrls: ['./live-booking-form.scss']
})
export class LiveBookingFormComponent implements OnInit {
  package: any = null;
  booking = {
    packageId: 0,
    bookingDate: '',
    address: '',
    city: '',
    paymentMethod: 'cod' as 'cod' | 'online',
    notes: ''
  };

  selectedDate: Date | null = null;
  selectedTime: string = '';
  minDate: Date = new Date();

  timeSlots: string[] = [
    '06:00 AM', '07:00 AM', '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM',
    '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM',
    '06:00 PM', '07:00 PM', '08:00 PM', '09:00 PM', '10:00 PM'
  ];

  submitting = false;
  successMessage = '';

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private liveService = inject(LiveService);
  private authService = inject(AuthService);
  private uiLoader = inject(NgxUiLoaderService);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.router.navigate(['/live-packages']);
      return;
    }

    this.booking.packageId = id;
    this.uiLoader.start();

    this.liveService.getPackageById(id).subscribe({
      next: (res) => {
        this.package = res.data || res;
        this.loadUserDefaults();
        this.uiLoader.stop();
      },
      error: () => {
        this.uiLoader.stop();
        alert('Package not found');
        this.router.navigate(['/live-packages']);
      }
    });
  }

  loadUserDefaults(): void {
    this.authService.getCheckoutSuggestions().subscribe({
      next: (res) => {
        if (res && res.success && res.data) {
          this.booking.address = res.data.address || res.data.defaultAddress || '';
          this.booking.city = res.data.city || res.data.defaultCity || '';
        }
      }
    });
  }

  combineDateTime(): void {
    if (!this.selectedDate || !this.selectedTime) return;

    const year = this.selectedDate.getFullYear();
    const month = String(this.selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(this.selectedDate.getDate()).padStart(2, '0');

    let [time, modifier] = this.selectedTime.split(' ');
    let [hoursStr, minutesStr] = time.split(':');
    let hours = parseInt(hoursStr, 10);

    if (modifier === 'PM' && hours < 12) hours += 12;
    if (modifier === 'AM' && hours === 12) hours = 0;

    const finalHours = String(hours).padStart(2, '0');
    const finalMinutes = String(minutesStr).padStart(2, '0');

    this.booking.bookingDate = `${year}-${month}-${day} ${finalHours}:${finalMinutes}:00`;
  }

  goBack(): void {
    this.router.navigate(['/live-packages']);
  }

  onSubmit(): void {
    if (!this.booking.bookingDate || !this.booking.address || !this.booking.city) {
      alert('Please complete all required schedule and location entries.');
      return;
    }

    this.submitting = true;
    this.uiLoader.start();

    this.liveService.createBooking(this.booking).subscribe({
      next: (res) => {
        this.successMessage = '🎉 Booking Successful!';
        this.submitting = false;
        this.uiLoader.stop();

        setTimeout(() => {
          this.router.navigate(['/my-live-bookings']);
        }, 1800);
      },
      error: (err) => {
        alert(err.error?.message || 'Failed to create booking. Please try again.');
        this.submitting = false;
        this.uiLoader.stop();
      }
    });
  }
}