import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { AuthService } from '../../auth/services/auth';
import { MessageService } from '../../services/message/message';

interface InquiryCategory {
  value: string;
  label: string;
  icon: string;
  description: string;
}

@Component({
  selector: 'app-request-call-modal',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatSelectModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './request-call-model.html',
  styleUrl: './request-call-model.scss'
})
export class RequestCallModalComponent implements OnInit {
  private dialogRef = inject(MatDialogRef<RequestCallModalComponent>);
  private messageService = inject(MessageService);
  private auth = inject(AuthService);
  private toast = inject(ToastrService);

  showForm = false;
  isSubmitting = false;
  isSubmitted = false;
  selectedCategory = '';

  inquiryCategories: InquiryCategory[] = [
    {
      value: 'rental_camera',
      label: 'Rental Camera',
      icon: '📷',
      description: 'Professional camera rental services'
    },
    {
      value: 'photoshoot',
      label: 'Photoshoot Booking',
      icon: '📸',
      description: 'Book professional photoshoot sessions'
    },
    {
      value: 'general',
      label: 'General Inquiry',
      icon: '💬',
      description: 'Other questions and feedback'
    }
  ];

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      this.toast.error('Session expired. Please log in again.', 'Unauthorized');
      this.close();
    }
  }

  close(): void {
    this.dialogRef.close();
  }

  showInquiryForm(): void {
    this.showForm = true;
  }

  goBack(): void {
    this.showForm = false;
    this.selectedCategory = '';
  }

  selectCategory(categoryValue: string): void {
    if (!this.isSubmitting) {
      this.selectedCategory = categoryValue;
    }
  }

  getSelectedCategory(): InquiryCategory | undefined {
    return this.inquiryCategories.find(cat => cat.value === this.selectedCategory);
  }

  submitRequest(): void {
    if (!this.selectedCategory) {
      this.toast.warning('Please select an inquiry type.', 'Selection Required');
      return;
    }

    if (this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;
    const payload = { subject: this.selectedCategory };

    this.messageService.requestCallback(payload)
      .pipe(
        finalize(() => {
          this.isSubmitting = false;
        })
      )
      .subscribe({
        next: (res: any) => {
          this.isSubmitted = true;
          this.toast.success(
            'Your callback request has been submitted successfully.',
            'Request Submitted'
          );

          setTimeout(() => {
            this.close();
          }, 3500);
        },
        error: (err) => {
          const errorMsg = err.error?.message || 'Unable to process your request. Please try again later.';
          this.toast.error(errorMsg, 'Request Failed');
          console.error('Callback request error:', err);
        }
      });
  }
}