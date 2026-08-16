import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { LivePackage, LiveService } from '../../../services/live/live';
import { MaterialModule } from '../../../../shared/material/material-module';

@Component({
  selector: 'app-add-live-package',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MaterialModule
  ],
  templateUrl: './add-live-package.html',
  styleUrl: './add-live-package.scss'
})
export class AddLivePackage implements OnInit {
  packageForm!: FormGroup;
  isSubmitting = false;
  isEditMode = false;
  packageId: number | null = null;
  successMessage = '';
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private liveService: LiveService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.verifyAdminRegistry();
    this.initForm();
    this.checkForEditMode();
  }

  /** Ensure the administration configuration context is present on initialization */
  private verifyAdminRegistry(): void {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      this.errorMessage = 'Authenticated administrative registry not found. Redirecting to access panel...';
      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 2500);
    }
  }

  private initForm(): void {
    this.packageForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      price: ['', [Validators.required, Validators.min(0)]],
      duration_hours: ['', [Validators.required, Validators.min(1)]],
      max_people: ['', [Validators.required, Validators.min(1)]],
      image: ['', [Validators.required]],
      is_active: [1, [Validators.required]]
    });
  }

  /** Checks routing history parameters to determine if we are updating a package */
  private checkForEditMode(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.packageId = +idParam;
      this.isEditMode = true;
      this.loadPackageDetails(this.packageId);
    }
  }

  /** Fetches targeted item properties from backend schema maps to fill control nodes */
  private loadPackageDetails(id: number): void {
    this.isSubmitting = true;
    this.liveService.getPackageById(id).subscribe({
      next: (pkg: LivePackage) => {
        this.isSubmitting = false;
        if (pkg) {
          this.packageForm.patchValue({
            name: pkg.name,
            description: pkg.description,
            price: pkg.price,
            duration_hours: pkg.duration_hours,
            max_people: pkg.max_people,
            image: pkg.image,
            is_active: pkg.is_active
          });
        }
      },
      error: (err) => {
        this.isSubmitting = false;
        this.errorMessage = 'Failed to load live package details from registry context.';
        console.error(err);
      }
    });
  }

  onSubmit(): void {
    if (this.packageForm.invalid) {
      this.packageForm.markAllAsTouched();
      return;
    }

    const verifyToken = localStorage.getItem('adminToken');
    if (!verifyToken) {
      this.errorMessage = 'Your administrative login registry session expired. Please log in again.';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const packageData: LivePackage = this.packageForm.value;

    if (this.isEditMode && this.packageId !== null) {
      // Execute UPDATE workflow strategy matrix
      this.liveService.updatePackage(this.packageId, packageData).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.successMessage = 'Live package data mapping modified successfully!';
          setTimeout(() => this.router.navigate(['/admin/live-bookings']), 2000);
        },
        error: (err) => this.handleSubmissionError(err)
      });
    } else {
      // Execute CREATE workflow strategy matrix
      this.liveService.createPackage(packageData).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.successMessage = 'Live package published successfully!';
          this.packageForm.reset({ is_active: 1 });
          setTimeout(() => this.router.navigate(['/live-packages']), 2000);
        },
        error: (err) => this.handleSubmissionError(err)
      });
    }
  }

  private handleSubmissionError(err: any): void {
    this.isSubmitting = false;
    if (err.status === 401) {
      this.errorMessage = 'Session authorization failed. Authenticated registry dropped.';
    } else {
      this.errorMessage = 'Backend verification failure. Package metrics could not be synchronized.';
    }
    console.error(err);
  }
}