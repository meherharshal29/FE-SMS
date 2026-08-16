import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MaterialModule } from '../../../../shared/material/material-module';
import { PackageService } from '../../../services/package/package';

@Component({
  selector: 'app-add-package',
  standalone: true,
  templateUrl: './add-package.html',
  styleUrls: ['./add-package.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule,
    MaterialModule,
    MatSnackBarModule
  ]
})
export class AddPackageComponent {
  packageForm: FormGroup;
  selectedFiles: File[] = [];
  imagePreviews: string[] = [];
  isSubmitting = false;

  categories = [
    'Wedding', 'Pre-Wedding', 'Engagement', 'Maternity', 'Newborn',
    'Kids & Baby', 'Birthday', 'Anniversary', 'House Warming',
    'Corporate Event', 'Conference', 'Product Photography',
    'Food & Beverage', 'Architecture/Interior', 'Real Estate',
    'Fashion/Model Shoot', 'Portfolio', 'Travel & Tourism',
    'Documentary', 'Sports', 'Candid Portrait', 'Family Portrait',
    'Graduation', 'Music/Concert', 'Fine Art', 'Other'
  ];

  constructor(
    private fb: FormBuilder,
    private packageService: PackageService,
    private snackBar: MatSnackBar,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.packageForm = this.fb.group({
      title: ['', Validators.required],
      price: ['', [Validators.required, Validators.min(1)]],
      category: ['Wedding', Validators.required],
      description: ['', Validators.required],

      includesDrone: [false],
      includesCandid: [false],
      includesCinematicVideo: [false],
      includesTraditionalVideo: [true],
      includesPreWedding: [false],
      includesLiveStreaming: [false],
      includesCrane: [false],
      includesLedWall: [false],

      deliverablesInput: ['', Validators.required],
      albumSize: ['12x36'],
      albumSheets: [50],
      albumType: ['Karizma']
    });
  }

  onFileSelected(event: any) {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    if (this.selectedFiles.length + files.length > 10) {
      this.snackBar.open('Cannot add items. Maximum 10 gallery images allowed total!', 'Close', { duration: 3000 });
      return;
    }

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.match('image.*')) {
        this.snackBar.open(`File "${file.name}" is not a valid image format.`, 'Close', { duration: 2500 });
        continue;
      }

      this.selectedFiles.push(file);
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreviews.push(e.target.result);
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    }

    event.target.value = '';
  }

  removeImage(index: number) {
    this.selectedFiles.splice(index, 1);
    this.imagePreviews.splice(index, 1);
    this.cdr.detectChanges();
  }

  onSubmit() {
    if (this.packageForm.invalid) {
      this.snackBar.open('Please fill all required fields validation requirements.', 'Close', { duration: 3000 });
      return;
    }

    if (this.selectedFiles.length < 1) {
      this.snackBar.open('Please select at least 1 image to describe this package.', 'Close', { duration: 3000 });
      return;
    }

    if (this.selectedFiles.length > 10) {
      this.snackBar.open('Maximum limits breached. You cannot upload more than 10 active gallery images.', 'Close', { duration: 3000 });
      return;
    }

    this.isSubmitting = true;
    this.cdr.detectChanges();

    const formData = new FormData();
    const val = this.packageForm.value;

    formData.append('title', val.title);
    formData.append('price', String(val.price));
    formData.append('category', val.category);
    formData.append('description', val.description);

    formData.append('includesDrone', val.includesDrone ? '1' : '0');
    formData.append('includesCandid', val.includesCandid ? '1' : '0');
    formData.append('includesCinematicVideo', val.includesCinematicVideo ? '1' : '0');
    formData.append('includesTraditionalVideo', val.includesTraditionalVideo ? '1' : '0');
    formData.append('includesPreWedding', val.includesPreWedding ? '1' : '0');
    formData.append('includesLiveStreaming', val.includesLiveStreaming ? '1' : '0');
    formData.append('includesCrane', val.includesCrane ? '1' : '0');
    formData.append('includesLedWall', val.includesLedWall ? '1' : '0');

    const deliverablesArray = val.deliverablesInput
      .split(',')
      .map((s: string) => s.trim())
      .filter(Boolean);
    formData.append('deliverables', JSON.stringify(deliverablesArray));

    const albumObj = {
      size: val.albumSize,
      sheets: val.albumSheets,
      type: val.albumType
    };
    formData.append('albumDetails', JSON.stringify(albumObj));

    this.selectedFiles.forEach((file: File) => {
      formData.append('images[]', file, file.name);
    });

    this.packageService.createPackage(formData).subscribe({
      next: (res) => {
        this.snackBar.open('Package Created Successfully!', 'Close', { duration: 3000 });
        // Corrected route path matching your view/manage wedding packages module config
        this.router.navigate(['/admin/view-wedding-package']);
      },
      error: (err) => {
        console.error('Submission processing Error:', err);
        const errorMsg = err.message || 'Failed to create package. Check connection.';
        this.snackBar.open(errorMsg, 'Close', { duration: 4000 });
        this.isSubmitting = false;
        this.cdr.detectChanges();
      }
    });
  }
}