import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../../shared/material/material-module';
import { CameraService, Category, CameraImage } from '../../../services/camera/camera';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { NgxUiLoaderService } from 'ngx-ui-loader';

interface DisplayImage {
  id?: number;
  url: string;
  isExisting: boolean;
  file?: File;
  toDelete?: boolean;        // New flag
}

@Component({
  selector: 'app-edit-camera',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MaterialModule],
  templateUrl: './edit-camera.html',
  styleUrls: ['./edit-camera.scss']
})
export class EditCameraComponent implements OnInit {
  private fb = inject(FormBuilder);
  private cameraService = inject(CameraService);
  private toastr = inject(ToastrService);
  private loader = inject(NgxUiLoaderService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  cameraForm!: FormGroup;
  cameraId!: number;
  categories: Category[] = [];

  displayImages: DisplayImage[] = [];   // Single source of truth
  isSubmitting = false;

  private readonly MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

  ngOnInit(): void {
    this.cameraId = Number(this.route.snapshot.paramMap.get('id'));
    if (!this.cameraId) {
      this.toastr.error('Invalid Camera ID');
      this.router.navigate(['/admin/view-cameras']);
      return;
    }

    this.initForm();
    this.loadCategories();
    this.loadCamera();
  }

  private initForm(): void {
    this.cameraForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      brand: ['', Validators.required],
      categoryId: [null, Validators.required],
      modelNumber: [''],
      pricePerDay: [null, [Validators.required, Validators.min(0.01)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      resolution: [''],
      sensor: [''],
      iso: ['100-51200'],
      video: ['4K 30p']
    });
  }

  private loadCategories(): void {
    this.cameraService.getCategories().subscribe({
      next: (res) => this.categories = res.data || [],
      error: () => this.toastr.error('Failed to load categories')
    });
  }

  private loadCamera(): void {
    this.loader.start();
    this.cameraService.getCameraById(this.cameraId).subscribe({
      next: (res) => {
        const camera = res.data;

        // Patch form
        let specs: any = {};
        try {
          specs = typeof camera.specifications === 'string'
            ? JSON.parse(camera.specifications)
            : camera.specifications || {};
        } catch (e) { specs = {}; }

        this.cameraForm.patchValue({
          name: camera.name,
          brand: camera.brand,
          categoryId: camera.categoryId,
          modelNumber: camera.modelNumber,
          pricePerDay: camera.pricePerDay,
          description: camera.description,
          resolution: specs.resolution || '',
          sensor: specs.sensor || '',
          iso: specs.iso || '100-51200',
          video: specs.video || '4K 30p'
        });

        // Load existing images
        this.displayImages = (camera.images || []).map((img: CameraImage) => ({
          id: img.id,
          url: img.url,
          isExisting: true
        }));

        this.loader.stop();
      },
      error: () => {
        this.loader.stop();
        this.toastr.error('Failed to load camera details');
        this.router.navigate(['/admin/view-cameras']);
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files) return;

    Array.from(input.files).forEach(file => {
      if (file.size > this.MAX_FILE_SIZE_BYTES) {
        this.toastr.error(`${file.name} is too large (max 10MB)`);
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        this.displayImages.push({
          url: reader.result as string,
          file: file,
          isExisting: false
        });
      };
      reader.readAsDataURL(file);
    });

    input.value = '';
  }

  removeImage(index: number): void {
    const image = this.displayImages[index];

    if (image.isExisting) {
      // Mark for deletion (don't remove from array immediately)
      image.toDelete = true;
      this.toastr.info('Image marked for removal. Save to apply changes.');
    } else {
      // New uploaded image → remove immediately
      this.displayImages.splice(index, 1);
    }
  }

  // Optional: Restore image that was marked for deletion
  restoreImage(index: number): void {
    if (this.displayImages[index]) {
      this.displayImages[index].toDelete = false;
    }
  }

  onSubmit(): void {
    if (this.cameraForm.invalid || this.displayImages.length === 0) {
      this.cameraForm.markAllAsTouched();
      this.toastr.warning('Please fill the form and keep at least 1 image.');
      return;
    }

    this.isSubmitting = true;
    this.loader.start();

    const formData = new FormData();

    // Append form fields
    Object.keys(this.cameraForm.value).forEach(key => {
      if (!['resolution', 'sensor', 'iso', 'video'].includes(key)) {
        formData.append(key, this.cameraForm.value[key]);
      }
    });

    // Append specifications
    const specs = {
      resolution: this.cameraForm.value.resolution,
      sensor: this.cameraForm.value.sensor,
      iso: this.cameraForm.value.iso,
      video: this.cameraForm.value.video
    };
    formData.append('specifications', JSON.stringify(specs));

    // === IMPORTANT: Send keep + new files + mark deleted ===
    const keepImageIds: number[] = [];

    this.displayImages.forEach(img => {
      if (img.isExisting && !img.toDelete) {
        if (img.id) keepImageIds.push(img.id);
      } else if (!img.isExisting && img.file) {
        formData.append('images', img.file);   // New files
      }
    });

    // Send IDs of images to KEEP
    if (keepImageIds.length > 0) {
      formData.append('keepImageIds', JSON.stringify(keepImageIds));
    }

    this.cameraService.updateCamera(this.cameraId, formData).subscribe({
      next: () => {
        this.loader.stop();
        this.toastr.success('Camera updated successfully!');
        this.router.navigate(['/admin/view-cameras']);
      },
      error: (err) => {
        this.loader.stop();
        this.isSubmitting = false;
        this.toastr.error(err.error?.message || 'Update failed');
      }
    });
  }
}