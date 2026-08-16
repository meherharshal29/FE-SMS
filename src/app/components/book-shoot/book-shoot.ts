import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

// Material Imports
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Footer } from "../../common/footer/footer";
import { PackageService } from '../../services/package/package';
import { BookingService } from '../../services/booking/booking';

@Component({
  selector: 'app-book-shoot',
  standalone: true,
  providers: [DatePipe],
  imports: [
    CommonModule, ReactiveFormsModule, RouterModule, MatInputModule,
    MatFormFieldModule, MatDatepickerModule, MatNativeDateModule,
    MatButtonModule, MatIconModule, MatCardModule, MatSnackBarModule,
    MatProgressSpinnerModule,
    Footer
  ],
  templateUrl: './book-shoot.html',
  styleUrls: ['./book-shoot.scss']
})
export class BookShootComponent implements OnInit {
  bookingForm!: FormGroup;
  selectedPackage: any = null;
  isSubmitting = false;
  minDate = new Date();

  private fb = inject(FormBuilder);
  private packageService = inject(PackageService);
  private bookingService = inject(BookingService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);
  private datePipe = inject(DatePipe);

  ngOnInit(): void {
    // Standardized fallback route query checking mapping matrices
    const id = this.route.snapshot.paramMap.get('packageId') || this.route.snapshot.paramMap.get('id');
    if (id) {
      this.initForm(id);
      this.loadPackage(id);
    } else {
      this.snackBar.open('Invalid Package Selection Specified', 'Close', { duration: 3000 });
      this.router.navigate(['/packages']);
    }
  }

  initForm(packageId: string) {
    this.bookingForm = this.fb.group({
      packageId: [parseInt(packageId, 10), Validators.required],
      eventDate: ['', Validators.required],
      eventLocation: ['', [Validators.required, Validators.minLength(5)]],
      specialRequirements: [''],
      paymentMethod: ['upi'] // Fallback default property initialization matches table structure definitions
    });
  }

  loadPackage(id: string) {
    this.packageService.getPackageById(parseInt(id, 10)).subscribe({
      next: (res: any) => {
        this.selectedPackage = res.data || res;
      },
      error: () => {
        this.snackBar.open('Error loading package configuration context rules', 'Close', { duration: 3000 });
        this.router.navigate(['/packages']);
      }
    });
  }

  onSubmit() {
    if (this.bookingForm.invalid || this.isSubmitting) return;

    this.isSubmitting = true;

    // Formatting date pattern context configurations targeting Sequelize natively
    const rawDate = this.bookingForm.value.eventDate;
    const formattedDate = this.datePipe.transform(rawDate, 'yyyy-MM-dd') || '';

    // Build the payload keeping model parameters completely intact
    const payload = {
      packageId: intvalOrString(this.bookingForm.value.packageId),
      eventDate: formattedDate,
      eventLocation: this.bookingForm.value.eventLocation,
      specialRequirements: this.bookingForm.value.specialRequirements || '',
      paymentMethod: this.bookingForm.value.paymentMethod || 'upi'
    };

    this.bookingService.createBooking(payload).subscribe({
      next: (res) => {
        this.snackBar.open('Booking Request Submitted Safely!', 'Success', { duration: 5000 });
        this.router.navigate(['/auth/order-history']);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.snackBar.open(err.message || 'Booking validation pipeline fault encountered', 'Close', { duration: 4000 });
      }
    });
  }
}

function intvalOrString(val: any): number {
  const parsed = parseInt(val, 10);
  return isNaN(parsed) ? val : parsed;
}