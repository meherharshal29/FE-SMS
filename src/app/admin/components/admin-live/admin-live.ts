import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MaterialModule } from '../../../shared/material/material-module';
import { LiveService } from '../../services/live/live';

@Component({
  selector: 'app-admin-live',
  standalone: true,
  imports: [CommonModule, FormsModule, MaterialModule],
  templateUrl: './admin-live.html',
  styleUrl: './admin-live.scss'
})
export class AdminLiveComponent implements OnInit {
  liveData: any = {
    title: '',
    description: '',
    youtube_url: ''
  };

  selectedImage: File | undefined = undefined;
  selectedImageName = '';

  loading = false;
  lives: any[] = [];
  displayedColumns = ['preview', 'title', 'description', 'actions'];

  constructor(private liveService: LiveService) { }

  ngOnInit() {
    this.loadLives();
  }

  onImageSelect(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedImage = file;
      this.selectedImageName = file.name;
    }
  }

  isFormValid(): boolean {
    return !!this.liveData.title &&
      this.liveData.description?.length >= 10 &&
      this.liveData.description?.length <= 500;
  }

  submitLive() {
    if (!this.isFormValid()) {
      alert("Title and Description (50-1000 chars) are required.");
      return;
    }

    this.loading = true;

    this.liveService.addLive(this.liveData, this.selectedImage).subscribe({
      next: (res: any) => {
        alert(res.message || "Live content added successfully!");
        this.resetForm();
        this.loadLives();
      },
      error: (err) => {
        console.error(err);
        alert(err.error?.message || "Failed to save");
      },
      complete: () => this.loading = false
    });
  }

  loadLives() {
    this.liveService.getAllLives().subscribe({
      next: (res: any) => this.lives = res.data || [],
      error: () => console.error("Failed to load lives")
    });
  }

  deleteLive(id: number) {
    if (confirm("Delete this live content?")) {
      this.liveService.deleteLive(id).subscribe({
        next: () => this.loadLives(),
        error: () => alert("Failed to delete")
      });
    }
  }

  private resetForm() {
    this.liveData = { title: '', description: '', youtube_url: '' };
    this.selectedImage = undefined;
    this.selectedImageName = '';
  }
}