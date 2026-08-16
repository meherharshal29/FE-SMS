import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MaterialModule } from '../../../../shared/material/material-module';
import { PackageService } from '../../../services/package/package';

@Component({
  selector: 'app-edit-package',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, MaterialModule],
  templateUrl: './edit-package.html',
  styleUrls: ['./edit-package.scss']
})
export class EditPackageComponent implements OnInit {
  packageForm!: FormGroup;
  packageId!: string;
  existingImages: any[] = [];
  selectedFiles: File[] = [];
  imagePreviews: string[] = [];
  isLoading = true;
  isSubmitting = false;

  categories = [
    'Wedding', 'Pre-Wedding', 'Engagement', 'Maternity', 'Newborn',
    'Kids & Baby', 'Birthday', 'Anniversary', 'House Warming',
    'Corporate Event', 'Conference', 'Product Photography',
    'Food & Beverage', 'Architecture/Interior', 'Real Estate',
    'Fashion/Model Shoot', 'Portfolio', 'Travel & Tourism',
    'Documentary', 'Sports', 'Candid Portrait', 'Family Portrait',
    'Graduation', 'Music/Concert', 'Fine Art', 'Other'
  ].sort();

  private fb = inject(FormBuilder);
  private packageService = inject(PackageService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit() {
    this.packageId = this.route.snapshot.paramMap.get('id')!;
    if (!this.packageId) {
      this.router.navigate(['/admin/view-wedding-package']);
      return;
    }
    this.initForm();
    this.loadPackage();
  }

  private initForm() {
    this.packageForm = this.fb.group({
      title: ['', Validators.required],
      price: [null, [Validators.required, Validators.min(1)]],
      category: ['', Validators.required],
      description: ['', Validators.required],
      includesDrone: [false],
      includesCandid: [false],
      includesCinematicVideo: [false],
      includesTraditionalVideo: [false],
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

  private loadPackage() {
    this.packageService.getPackageById(this.packageId).subscribe({
      next: (res) => {
        const pkg = res?.data || res;
        if (!pkg) {
          throw new Error('Invalid package structure');
        }

        this.existingImages = pkg.images || [];

        let delivStr = '';
        if (Array.isArray(pkg.deliverables)) {
          delivStr = pkg.deliverables.join(', ');
        } else if (typeof pkg.deliverables === 'string') {
          try {
            const parsed = JSON.parse(pkg.deliverables);
            delivStr = Array.isArray(parsed) ? parsed.join(', ') : pkg.deliverables;
          } catch {
            delivStr = pkg.deliverables;
          }
        }

        let albumDetailsObj = pkg.albumDetails;
        if (typeof albumDetailsObj === 'string') {
          try { albumDetailsObj = JSON.parse(albumDetailsObj); } catch { albumDetailsObj = {}; }
        }

        this.packageForm.patchValue({
          title: pkg.title,
          price: pkg.price,
          category: pkg.category,
          description: pkg.description,
          includesDrone: pkg.includesDrone === 1 || pkg.includesDrone === true || pkg.includesDrone === '1',
          includesCandid: pkg.includesCandid === 1 || pkg.includesCandid === true || pkg.includesCandid === '1',
          includesCinematicVideo: pkg.includesCinematicVideo === 1 || pkg.includesCinematicVideo === true || pkg.includesCinematicVideo === '1',
          includesTraditionalVideo: pkg.includesTraditionalVideo === 1 || pkg.includesTraditionalVideo === true || pkg.includesTraditionalVideo === '1',
          includesPreWedding: pkg.includesPreWedding === 1 || pkg.includesPreWedding === true || pkg.includesPreWedding === '1',
          includesLiveStreaming: pkg.includesLiveStreaming === 1 || pkg.includesLiveStreaming === true || pkg.includesLiveStreaming === '1',
          includesCrane: pkg.includesCrane === 1 || pkg.includesCrane === true || pkg.includesCrane === '1',
          includesLedWall: pkg.includesLedWall === 1 || pkg.includesLedWall === true || pkg.includesLedWall === '1',
          deliverablesInput: delivStr,
          albumSize: albumDetailsObj?.size || '12x36',
          albumSheets: albumDetailsObj?.sheets || 50,
          albumType: albumDetailsObj?.type || 'Karizma'
        });

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.snackBar.open('Failed to load package details', 'Close', { duration: 3000 });
        this.router.navigate(['/admin/view-wedding-package']);
      }
    });
  }

  onFileSelected(event: any) {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const totalCurrentCount = this.existingImages.length + this.selectedFiles.length;
    if (totalCurrentCount + files.length > 10) {
      this.snackBar.open('Action blocked! Total package images cannot exceed 10 items.', 'Close', { duration: 3000 });
      return;
    }

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.match('image.*')) {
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

  removeNewImage(index: number) {
    this.selectedFiles.splice(index, 1);
    this.imagePreviews.splice(index, 1);
    this.cdr.detectChanges();
  }

  deleteExistingImage(imageId: number) {
    const totalRemainingImages = this.existingImages.length + this.selectedFiles.length;
    if (totalRemainingImages <= 1) {
      this.snackBar.open('Cannot delete. Packages must contain at least 1 persistent gallery image.', 'Close', { duration: 3000 });
      return;
    }

    if (!confirm('Remove this photo locally from the display collection? It will be applied when you click save.')) return;

    this.existingImages = this.existingImages.filter(img => img.id !== imageId);
    this.cdr.detectChanges();
  }

  onSubmit() {
    if (this.packageForm.invalid) {
      this.snackBar.open('Please resolve any configuration form errors.', 'Close', { duration: 3000 });
      return;
    }

    const totalFinalCount = this.existingImages.length + this.selectedFiles.length;
    if (totalFinalCount < 1 || totalFinalCount > 10) {
      this.snackBar.open(`Image validation constraint broken! Total images must be between 1 and 10. (Currently: ${totalFinalCount})`, 'Close', { duration: 4000 });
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

    const bools = [
      'includesDrone', 'includesCandid', 'includesCinematicVideo', 'includesTraditionalVideo',
      'includesPreWedding', 'includesLiveStreaming', 'includesCrane', 'includesLedWall'
    ];
    bools.forEach(k => formData.append(k, String(val[k])));

    const deliverables = val.deliverablesInput.split(',').map((s: string) => s.trim()).filter(Boolean);
    formData.append('deliverables', JSON.stringify(deliverables));

    formData.append('albumDetails', JSON.stringify({
      size: val.albumSize,
      sheets: val.albumSheets,
      type: val.albumType
    }));

    this.selectedFiles.forEach(f => {
      formData.append('images[]', f, f.name);
    });

    const keepIds = this.existingImages.map(img => img.id);
    formData.append('keepImageIds', JSON.stringify(keepIds));

    this.packageService.updatePackage(this.packageId, formData).subscribe({
      next: () => {
        this.snackBar.open('Collection updated successfully!', 'Close', { duration: 3000 });
        this.router.navigate(['/admin/view-wedding-package']);
      },
      error: (err) => {
        console.error('Update operation failure context:', err);
        this.isSubmitting = false;
        const errMsg = err.error?.message || err.message || 'Server optimization parameters failed to submit modifications.';
        this.snackBar.open(errMsg, 'Close', { duration: 4000 });
        this.cdr.detectChanges();
      }
    });
  }
}