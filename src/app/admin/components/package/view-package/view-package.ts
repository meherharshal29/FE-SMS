import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Subject, takeUntil, finalize, catchError, of } from 'rxjs';
import { MaterialModule } from '../../../../shared/material/material-module';
import { PackageService } from '../../../services/package/package';

@Component({
  selector: 'app-view-package',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MaterialModule,
    MatSnackBarModule,
    DecimalPipe
  ],
  templateUrl: './view-package.html',
  styleUrl: './view-package.scss'
})
export class ViewPackageComponent implements OnInit, OnDestroy {

  packages: any[] = [];
  isLoading = true;
  isUpdating = false;       

  private readonly destroy$ = new Subject<void>();
  private readonly packageService = inject(PackageService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly cdr = inject(ChangeDetectorRef);  

  ngOnInit(): void {
    this.loadPackages();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /** Optimized loading with better error handling */
  loadPackages(): void {
    this.isLoading = true;
    this.cdr.detectChanges(); // Immediate UI feedback

    this.packageService.getAllPackages()
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        }),
        catchError(err => {
          console.error('Error loading packages:', err);
          this.snackBar.open('Failed to load packages. Please try again.', 'Close', {
            duration: 4000,
            panelClass: ['error-snackbar']
          });
          return of({ data: [] });
        })
      )
      .subscribe({
        next: (res: any) => {
          this.packages = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []);
        }
      });
  }

  deletePackage(id: string | number): void {
    if (!confirm('Are you sure you want to delete this package? This action cannot be undone.')) {
      return;
    }

    this.isUpdating = true;
    this.cdr.detectChanges();

    this.packageService.deletePackage(id)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.isUpdating = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.snackBar.open('Package deleted successfully', 'Close', {
            duration: 2500,
            panelClass: ['success-snackbar']
          });
          this.loadPackages(); // Refresh list
        },
        error: (err) => {
          console.error('Delete failed:', err);
          this.snackBar.open(err.error?.message || 'Failed to delete package', 'Close', {
            duration: 4000,
            panelClass: ['error-snackbar']
          });
        }
      });
  }
}