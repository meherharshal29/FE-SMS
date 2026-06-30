import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { Router, RouterModule } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subject, takeUntil } from 'rxjs';
import { MaterialModule } from '../../../../shared/material/material-module';
import { Camera, CameraService } from '../../../services/camera/camera';

interface CameraSpecifications {
  resolution?: string;
  sensor?: string;
  iso?: string;
  video?: string;
  [key: string]: any;
}

@Component({
  selector: 'app-view-camera',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MaterialModule
  ],
  templateUrl: './view-camera.html',
  styleUrls: ['./view-camera.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed, void', style({ height: '0px', minHeight: '0', visibility: 'hidden' })),
      state('expanded', style({ height: '*', visibility: 'visible' })),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class ViewCameraComponent implements OnInit, OnDestroy {
  private readonly cameraService = inject(CameraService);
  private readonly toastr = inject(ToastrService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroy$ = new Subject<void>();

  // Base API configuration URL pointing to your backend server port
  private readonly baseUrl = 'http://localhost:5000/';

  readonly displayedColumns: string[] = ['image', 'name', 'brand', 'price', 'status', 'actions'];

  cameras: Camera[] = [];
  allCameras: Camera[] = [];
  expandedElement: Camera | null = null;
  loading = true;

  ngOnInit(): void {
    this.loadCameras();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCameras(): void {
    this.loading = true;
    this.cdr.detectChanges();

    this.cameraService.getAllCameras()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          const rawData = res.data || [];

          this.allCameras = rawData.map(camera => {
            let parsedSpecs: CameraSpecifications = {};
            if (typeof camera.specifications === 'string') {
              try {
                parsedSpecs = JSON.parse(camera.specifications);
              } catch (e) {
                parsedSpecs = {};
              }
            } else {
              parsedSpecs = camera.specifications || {};
            }

            return {
              ...camera,
              isNew: this.checkIfRecent(camera.createdAt),
              specifications: parsedSpecs
            };
          });

          this.cameras = [...this.allCameras];
          this.loading = false;
          this.cdr.detectChanges();

          if (this.cameras.length === 0) {
            this.toastr.info('No cameras found in inventory.');
          }
        },
        error: (err) => {
          this.loading = false;
          this.toastr.error('Failed to load cameras from production environment servers.');
          this.cdr.detectChanges();
          console.error(err);
        }
      });
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    const term = input.value.trim().toLowerCase();

    if (!term) {
      this.cameras = [...this.allCameras];
      this.cdr.detectChanges();
      return;
    }

    this.cameras = this.allCameras.filter(camera =>
      camera.name.toLowerCase().includes(term) ||
      camera.brand.toLowerCase().includes(term) ||
      (camera.modelNumber && camera.modelNumber.toLowerCase().includes(term))
    );
    this.cdr.detectChanges();
  }

  editCamera(id: number): void {
    this.router.navigate(['/admin/edit-camera', id]);
  }

  deleteCamera(camera: Camera): void {
    if (!confirm(`Are you sure you want to delete "${camera.name}"? This cannot be undone.`)) {
      return;
    }

    this.loading = true;
    this.cdr.detectChanges();

    this.cameraService.deleteCamera(camera.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.toastr.success('Camera asset deleted successfully');
          this.loadCameras();
        },
        error: (err) => {
          this.loading = false;
          this.toastr.error(err.error?.message || 'Delete operation failed.');
          this.cdr.detectChanges();
        }
      });
  }

  /**
   * Builds a reliable absolute URL for images or applies a programmatic asset fallback
   */
  getAbsoluteImageUrl(url: string | undefined | null): string {
    if (!url) {
      return 'https://placehold.co/600x400?text=No+Image';
    }
    // If the path is already fully absolute (Cloudinary or previous hotfixes), return it
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    // Concatenate standard relative paths neatly against our active ecosystem server
    return `${this.baseUrl}${url}`;
  }

  getPrimaryImage(camera: Camera): string {
    if (!camera.images || camera.images.length === 0) {
      return 'https://placehold.co/100x100?text=No+Img';
    }
    const primary = camera.images.find(img => img.isPrimary);
    const targetPath = primary ? primary.url : camera.images[0].url;
    return this.getAbsoluteImageUrl(targetPath);
  }

  /**
   * Gracefully intercepts server network disconnect triggers (like standard 404 or REFUSED responses)
   */
  handleImageError(event: Event): void {
    const element = event.target as HTMLImageElement;
    element.src = 'https://placehold.co/600x400?text=Image+Unavailable';
  }

  getSpec(camera: Camera, key: string): string {
    const specs = camera.specifications as CameraSpecifications;
    return specs && specs[key] ? specs[key] : '—';
  }

  toggleRow(camera: Camera): void {
    this.expandedElement = this.expandedElement === camera ? null : camera;
    this.cdr.detectChanges();
  }

  private checkIfRecent(dateString?: string): boolean {
    if (!dateString) return false;
    const diffInMinutes = (new Date().getTime() - new Date(dateString).getTime()) / (1000 * 60);
    return diffInMinutes < 5;
  }
}