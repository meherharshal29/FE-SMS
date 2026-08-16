import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subject, takeUntil, finalize, catchError, of } from 'rxjs';
import { MaterialModule } from '../../../../shared/material/material-module';
import { PackageService } from '../../../services/package/package';

@Component({
  selector: 'app-view-package',
  standalone: true,
  imports: [CommonModule, RouterModule, MaterialModule, DecimalPipe],
  templateUrl: './view-package.html',
  styleUrls: ['./view-package.scss']
})
export class ViewPackageComponent implements OnInit, OnDestroy {

  packages: any[] = [];
  isLoading = true;
  isUpdating = false;

  // Use a ES6 Set instance array pointer to handle dynamic expandable rows toggles
  expandedRows = new Set<number | string>();

  private destroy$ = new Subject<void>();
  private packageService = inject(PackageService);
  private snackBar = inject(MatSnackBar);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit() {
    this.loadPackages();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  toggleRow(id: number | string) {
    if (this.expandedRows.has(id)) {
      this.expandedRows.delete(id);
    } else {
      this.expandedRows.add(id);
    }
    this.cdr.markForCheck();
  }

  getDeliverablesText(deliverables: any): string {
    if (!deliverables) return 'No dynamic specifications listed.';
    if (Array.isArray(deliverables)) return deliverables.join(', ');
    if (typeof deliverables === 'string') {
      try {
        const parsed = JSON.parse(deliverables);
        return Array.isArray(parsed) ? parsed.join(', ') : deliverables;
      } catch {
        return deliverables;
      }
    }
    return String(deliverables);
  }

  loadPackages() {
    this.isLoading = true;
    this.cdr.markForCheck();

    this.packageService.getAllPackages().pipe(
      takeUntil(this.destroy$),
      finalize(() => {
        this.isLoading = false;
        this.cdr.markForCheck();
      }),
      catchError(err => {
        this.snackBar.open('Failed to load packages', 'Close', { duration: 4000 });
        console.error(err);
        return of({ data: [] });
      })
    ).subscribe({
      next: (res: any) => {
        this.packages = Array.isArray(res?.data) ? res.data : [];
      }
    });
  }

  deletePackage(id: number | string) {
    if (!confirm('Delete this package permanently?')) return;

    this.isUpdating = true;
    this.cdr.markForCheck();

    this.packageService.deletePackage(id).pipe(
      takeUntil(this.destroy$),
      finalize(() => {
        this.isUpdating = false;
        this.cdr.markForCheck();
      })
    ).subscribe({
      next: () => {
        this.snackBar.open('Package deleted successfully', 'OK', { duration: 2500 });
        this.loadPackages();
      },
      error: (err) => {
        this.snackBar.open(err.message || 'Delete failed', 'OK', { duration: 4000 });
      }
    });
  }
}