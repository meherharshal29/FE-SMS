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
    private cdr: ChangeDetectorRef   // ← Added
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
    if (!files) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.match('image.*')) continue;

      if (this.selectedFiles.length >= 10) {
        this.snackBar.open('Maximum 10 images allowed!', 'Close', { duration: 2000 });
        break;
      }

      this.selectedFiles.push(file);
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreviews.push(e.target.result);
        this.cdr.detectChanges(); // Safety for previews
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(index: number) {
    this.selectedFiles.splice(index, 1);
    this.imagePreviews.splice(index, 1);
  }

  onSubmit() {
    if (this.packageForm.invalid) {
      this.snackBar.open('Please fill all required fields.', 'Close', { duration: 3000 });
      return;
    }

    if (this.selectedFiles.length === 0) {
      this.snackBar.open('Please select at least one image.', 'Close', { duration: 3000 });
      return;
    }

    this.isSubmitting = true;
    this.cdr.detectChanges(); // ← Important: Force update before async call

    const formData = new FormData();
    const val = this.packageForm.value;

    formData.append('title', val.title);
    formData.append('price', val.price);
    formData.append('category', val.category);
    formData.append('description', val.description);

    formData.append('includesDrone', String(val.includesDrone));
    formData.append('includesCandid', String(val.includesCandid));
    formData.append('includesCinematicVideo', String(val.includesCinematicVideo));
    formData.append('includesTraditionalVideo', String(val.includesTraditionalVideo));
    formData.append('includesPreWedding', String(val.includesPreWedding));
    formData.append('includesLiveStreaming', String(val.includesLiveStreaming));
    formData.append('includesCrane', String(val.includesCrane));
    formData.append('includesLedWall', String(val.includesLedWall));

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

    this.selectedFiles.forEach(file => formData.append('images', file));

    this.packageService.createPackage(formData).subscribe({
      next: (res) => {
        this.snackBar.open('Package Created Successfully!', 'Close', { duration: 3000 });
        this.router.navigate(['/admin/packages']);
      },
      error: (err) => {
        console.error(err);
        this.snackBar.open(err.error?.message || 'Failed to create package', 'Close', { duration: 4000 });
        this.isSubmitting = false;
        this.cdr.detectChanges(); // ← Critical fix
      }
    });
  }
}