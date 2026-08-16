import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { ToastrService } from 'ngx-toastr';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { CameraService, Category } from '../../../services/camera/camera';

@Component({
  selector: 'app-add-camera',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatCardModule, MatSelectModule],
  templateUrl: './add-camera.html',
  styleUrls: ['./add-camera.scss']
})
export class AddCameraComponent implements OnInit {
  private fb = inject(FormBuilder);
  private cameraService = inject(CameraService);
  private toastr = inject(ToastrService);
  private loader = inject(NgxUiLoaderService);
  private cdr = inject(ChangeDetectorRef);

  cameraForm!: FormGroup;
  categories: Category[] = [];
  selectedFiles: File[] = [];
  imagePreviews: string[] = [];
  isSubmitting = false;

  private readonly MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

  ngOnInit(): void {
    this.initForm();
    this.loadCategories();
  }

  private loadCategories(): void {
    this.cameraService.getCategories().subscribe({
      next: (res) => {
        this.categories = res.data || [];
        this.cdr.markForCheck();           // Better than detectChanges here
      },
      error: () => this.toastr.error('Failed to load categories')
    });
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

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    const filesArray = Array.from(input.files);

    for (const file of filesArray) {
      if (this.selectedFiles.length >= 4) {
        this.toastr.warning('Maximum 4 images allowed.');
        break;
      }
      if (!file.type.startsWith('image/')) continue;
      if (file.size > this.MAX_FILE_SIZE_BYTES) {
        this.toastr.error(`${file.name} is too large. Max 10MB allowed.`);
        continue;
      }

      this.selectedFiles.push(file);

      const reader = new FileReader();
      reader.onload = (e) => {
        this.imagePreviews.push(e.target?.result as string);
        this.cdr.markForCheck();
      };
      reader.readAsDataURL(file);
    }

    input.value = ''; // Reset input
  }

  removeImage(index: number): void {
    this.selectedFiles.splice(index, 1);
    this.imagePreviews.splice(index, 1);
    this.cdr.markForCheck();
  }

  onSubmit(): void {
    if (this.cameraForm.invalid) {
      this.cameraForm.markAllAsTouched();
      this.toastr.warning('Please fill all required fields correctly.');
      return;
    }

    if (this.selectedFiles.length < 1) {
      this.toastr.warning('Please select at least 1 image.');
      return;
    }

    this.isSubmitting = true;
    this.loader.start();

    const formData = new FormData();

    // Append form fields
    Object.keys(this.cameraForm.value).forEach(key => {
      if (this.cameraForm.value[key] !== null && this.cameraForm.value[key] !== undefined) {
        formData.append(key, this.cameraForm.value[key]);
      }
    });

    // Append specifications as JSON
    const specs = {
      resolution: this.cameraForm.value.resolution,
      sensor: this.cameraForm.value.sensor,
      iso: this.cameraForm.value.iso,
      video: this.cameraForm.value.video
    };
    formData.append('specifications', JSON.stringify(specs));

    // Append images
    this.selectedFiles.forEach(file => {
      formData.append('images', file);        // Note: 'images' (not images[])
    });

    this.cameraService.addCamera(formData).subscribe({
      next: () => {
        this.loader.stop();
        this.toastr.success('Camera added successfully!');
        this.resetForm();
      },
      error: (err) => {
        this.loader.stop();
        this.toastr.error(err.error?.message || 'Failed to add camera');
      },
      complete: () => {
        this.isSubmitting = false;
        this.cdr.markForCheck();
      }
    });
  }

  private resetForm(): void {
    this.cameraForm.reset();
    this.initForm();
    this.selectedFiles = [];
    this.imagePreviews = [];
    this.cdr.markForCheck();
  }
}