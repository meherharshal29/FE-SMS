import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LiveService, LivePackage } from '../../../services/live/live';
import { MaterialModule } from '../../../../shared/material/material-module';

@Component({
  selector: 'app-view-live-package',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MaterialModule
  ],
  templateUrl: './view-live-package.html',
  styleUrl: './view-live-package.scss',
})
export class ViewLivePackageComponent implements OnInit {
  private liveService = inject(LiveService);

  // --- Reactive UI State Management ---
  public packages = signal<LivePackage[]>([]);
  public isLoading = signal<boolean>(true);
  public isSaving = signal<boolean>(false);
  public feedbackMessage = signal<string>('');
  public isError = signal<boolean>(false);

  // --- Modal / Form Management State ---
  public showModal = signal<boolean>(false);
  public isEditMode = signal<boolean>(false);
  public currentPackageId = signal<number | null>(null);

  // --- Decoupled Form Data Models ---
  public formName = signal<string>('');
  public formDescription = signal<string>('');
  public formPrice = signal<number>(0);
  public formDuration = signal<number>(0);
  public formMaxPeople = signal<number>(0);
  public formImage = signal<string>('');
  public formIsActive = signal<number>(1);

  ngOnInit(): void {
    this.loadPackagesLedger();
  }

  /**
   * Reads all packages from the active service database configuration
   */
  public loadPackagesLedger(): void {
    this.isLoading.set(true);
    this.liveService.getAllPackages().subscribe({
      next: (data) => {
        this.packages.set(Array.isArray(data) ? data : []);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.triggerNotification('Failed to retrieve streaming package definitions.', true);
        this.isLoading.set(false);
        console.error(err);
      }
    });
  }

  /**
   * Initializes the form model variables for new records
   */
  public openAddModal(): void {
    this.isEditMode.set(false);
    this.currentPackageId.set(null);
    this.resetFormState();
    this.showModal.set(true);
  }

  /**
   * Hydrates form models with data from a specific target array block
   */
  public openEditModal(pkg: LivePackage): void {
    if (!pkg.id) return;
    this.isEditMode.set(true);
    this.currentPackageId.set(pkg.id);

    this.formName.set(pkg.name);
    this.formDescription.set(pkg.description);
    this.formPrice.set(Number(pkg.price));
    this.formDuration.set(pkg.duration_hours);
    this.formMaxPeople.set(pkg.max_people);
    this.formImage.set(pkg.image);
    this.formIsActive.set(pkg.is_active);

    this.showModal.set(true);
  }

  public closeModal(): void {
    this.showModal.set(false);
    this.resetFormState();
  }

  /**
   * Saves or updates data based on component operational status flags
   */
  public savePackageSubmit(): void {
    if (!this.formName() || this.formPrice() <= 0 || this.formDuration() <= 0) {
      this.triggerNotification('Please populate all required fields properly.', true);
      return;
    }

    const payload: LivePackage = {
      name: this.formName().trim(),
      description: this.formDescription().trim(),
      price: this.formPrice(),
      duration_hours: this.formDuration(),
      max_people: this.formMaxPeople(),
      image: this.formImage().trim() || 'assets/fallback.jpg',
      is_active: this.formIsActive()
    };

    this.isSaving.set(true);

    if (this.isEditMode() && this.currentPackageId()) {
      this.liveService.updatePackage(this.currentPackageId()!, payload).subscribe({
        next: () => {
          this.triggerNotification('Package structural configurations updated successfully.');
          this.closeModal();
          this.loadPackagesLedger();
          this.isSaving.set(false);
        },
        error: (err) => {
          this.triggerNotification('Failed to save update configuration variables.', true);
          this.isSaving.set(false);
          console.error(err);
        }
      });
    } else {
      this.liveService.createPackage(payload).subscribe({
        next: () => {
          this.triggerNotification('New live package registered into active registry index.');
          this.closeModal();
          this.loadPackagesLedger();
          this.isSaving.set(false);
        },
        error: (err) => {
          this.triggerNotification('Failed to initialize database item insert loop.', true);
          this.isSaving.set(false);
          console.error(err);
        }
      });
    }
  }

  /**
   * Changes status parameters safely via administrative controls
   */
  public deletePackage(id: number | undefined): void {
    if (!id || !confirm('Mark this live production package as inactive?')) return;

    this.liveService.deletePackage(id).subscribe({
      next: () => {
        this.triggerNotification('Package entry deactivated successfully.');
        this.loadPackagesLedger();
      },
      error: (err) => {
        this.triggerNotification('Failed to flag package deactivation parameter.', true);
        console.error(err);
      }
    });
  }

  private resetFormState(): void {
    this.formName.set('');
    this.formDescription.set('');
    this.formPrice.set(0);
    this.formDuration.set(0);
    this.formMaxPeople.set(0);
    this.formImage.set('');
    this.formIsActive.set(1);
  }

  private triggerNotification(msg: string, error = false): void {
    this.feedbackMessage.set(msg);
    this.isError.set(error);
    setTimeout(() => {
      this.feedbackMessage.set('');
      this.isError.set(false);
    }, 4000);
  }
}