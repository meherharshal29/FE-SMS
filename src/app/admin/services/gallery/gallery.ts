import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface GalleryItem {
  id: number;
  url: string;
  thumbnailUrl?: string;
  mediaType: 'photo' | 'video' | 'reel';
  title: string;
  category: string;
}

@Injectable({ providedIn: 'root' })
export class GalleryService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/gallery`;

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': token ? `Bearer ${token}` : '',
    });
  }

  getGallery(): Observable<GalleryItem[]> {
    return this.http.get<{ success: boolean; data: GalleryItem[] }>(this.API_URL, {
      headers: this.getAuthHeaders()
    }).pipe(map(res => res.success ? res.data : []));
  }

  uploadPhotos(files: File[], titles: string[], categories: string[]): Observable<any> {
    const formData = new FormData();
    files.forEach((file, index) => {
      formData.append('photos[]', file);
      formData.append('titles[]', titles[index] || 'Untitled Photo');
      formData.append('categories[]', categories[index] || 'General');
    });

    return this.http.post(`${this.API_URL}/upload-photos`, formData, {
      headers: this.getAuthHeaders()
    });
  }

  uploadVideos(files: File[], titles: string[], categories: string[], isReel: string[]): Observable<any> {
    const formData = new FormData();
    files.forEach((file, index) => {
      formData.append('videos[]', file);
      formData.append('titles[]', titles[index] || 'Untitled Video');
      formData.append('categories[]', categories[index] || 'Cinematography');
      formData.append('isReel[]', isReel[index] || 'false');
    });

    return this.http.post(`${this.API_URL}/upload-videos`, formData, {
      headers: this.getAuthHeaders()
    });
  }

  deleteItem(id: number): Observable<any> {
    return this.http.delete(`${this.API_URL}/delete/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  bulkDelete(ids: number[]): Observable<any> {
    return this.http.post(`${this.API_URL}/bulk-delete`, { ids }, {
      headers: this.getAuthHeaders()
    });
  }
}