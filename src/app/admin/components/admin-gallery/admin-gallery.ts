import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SelectionModel } from '@angular/cdk/collections';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';
import { MaterialModule } from '../../../shared/material/material-module';
import { GalleryItem, GalleryService } from '../../services/gallery/gallery';

@Component({
  selector: 'app-admin-gallery',
  standalone: true,
  imports: [CommonModule, FormsModule, MaterialModule],
  templateUrl: './admin-gallery.html',
  styleUrl: './admin-gallery.scss'
})
export class AdminGalleryComponent implements OnInit {
  private galleryService = inject(GalleryService);
  private snackBar = inject(MatSnackBar);
  private cdr = inject(ChangeDetectorRef);

  loading = false;
  dataSource = new MatTableDataSource<GalleryItem>([]);
  selection = new SelectionModel<GalleryItem>(true, []);
  displayedColumns = ['select', 'preview', 'type', 'title', 'category', 'actions'];

  // Photo States
  photoFiles: File[] = [];
  photoPreviews: string[] = [];
  photoTitles: string[] = [];
  photoCats: string[] = [];

  // Video States
  videoFiles: File[] = [];
  videoTitles: string[] = [];
  videoCats: string[] = [];
  isReel: string[] = [];

  ngOnInit() {
    this.loadGallery();
  }

  loadGallery() {
    this.galleryService.getGallery().subscribe({
      next: (data) => {
        this.dataSource.data = data;
        this.cdr.detectChanges();
      },
      error: () => this.showNotif('Error loading gallery', 'error')
    });
  }

  async onPhotoSelect(event: any) {
    const files = event.target.files;
    if (!files?.length) return;

    const selectedFiles = Array.from(files).slice(0, 4) as File[];
    const previewPromises = selectedFiles.map(file =>
      new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e: any) => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      })
    );

    try {
      this.photoPreviews = await Promise.all(previewPromises);
      this.photoFiles = selectedFiles;
      this.photoTitles = selectedFiles.map(() => '');
      this.photoCats = selectedFiles.map(() => 'Wedding');
      this.cdr.detectChanges();
    } catch (error) {
      this.showNotif('Failed to load previews', 'error');
    }
  }

  onVideoSelect(event: any) {
    const files = event.target.files;
    if (!files?.length) return;

    this.videoFiles = Array.from(files).slice(0, 2) as File[];
    this.videoTitles = this.videoFiles.map(() => '');
    this.videoCats = this.videoFiles.map(() => 'Cinematography');
    this.isReel = this.videoFiles.map(() => 'false');
    this.cdr.detectChanges();
  }

  submitPhotos() {
    if (!this.photoFiles.length) {
      this.showNotif('Please select at least 1 photo', 'error');
      return;
    }

    this.loading = true;
    this.cdr.detectChanges();

    this.galleryService.uploadPhotos(this.photoFiles, this.photoTitles, this.photoCats).subscribe({
      next: (res: any) => {
        this.showNotif(res.message || 'Photos uploaded successfully!');
        this.resetPhotos();
        this.loadGallery();
      },
      error: (err) => {
        console.error(err);
        this.showNotif(err.error?.message || 'Upload failed', 'error');
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  submitVideos() {
    if (!this.videoFiles.length) {
      this.showNotif('Please select at least 1 video', 'error');
      return;
    }

    this.loading = true;
    this.cdr.detectChanges();

    this.galleryService.uploadVideos(this.videoFiles, this.videoTitles, this.videoCats, this.isReel).subscribe({
      next: (res: any) => {
        this.showNotif(res.message || 'Videos/Reels uploaded successfully!');
        this.resetVideos();
        this.loadGallery();
      },
      error: (err) => {
        console.error(err);
        this.showNotif(err.error?.message || 'Upload failed', 'error');
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  deleteSingle(id: number) {
    if (confirm('Delete this item?')) {
      this.galleryService.deleteItem(id).subscribe({
        next: () => {
          this.showNotif('Deleted successfully');
          this.loadGallery();
        },
        error: () => this.showNotif('Failed to delete', 'error')
      });
    }
  }

  deleteBulk() {
    const ids = this.selection.selected.map(item => item.id);
    if (ids.length === 0) return;

    if (confirm(`Delete ${ids.length} selected items?`)) {
      this.galleryService.bulkDelete(ids).subscribe({
        next: () => {
          this.showNotif('Items deleted successfully');
          this.selection.clear();
          this.loadGallery();
        },
        error: () => this.showNotif('Failed to delete items', 'error')
      });
    }
  }

  private resetPhotos() {
    this.photoFiles = [];
    this.photoPreviews = [];
    this.photoTitles = [];
    this.photoCats = [];
    this.loading = false;
    this.cdr.detectChanges();
  }

  private resetVideos() {
    this.videoFiles = [];
    this.videoTitles = [];
    this.videoCats = [];
    this.isReel = [];
    this.loading = false;
    this.cdr.detectChanges();
  }

  private showNotif(message: string, type: 'success' | 'error' = 'success') {
    this.snackBar.open(message, 'Close', {
      duration: 4000,
      panelClass: type === 'success' ? 'success-snack' : 'error-snack'
    });
  }

  toggleAll() {
    this.isAllSelected() ? this.selection.clear() : this.selection.select(...this.dataSource.data);
  }

  isAllSelected() {
    return this.selection.selected.length === this.dataSource.data.length;
  }
}