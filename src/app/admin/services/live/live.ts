import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

// ==========================================
// VALUE LAYER INTERFACES
// ==========================================

export interface LivePackage {
  id?: number;
  name: string;
  description: string;
  price: number | string;
  duration_hours: number;
  max_people: number;
  image: string;
  is_active: number;
  created_at?: string;
}

export interface LiveBooking {
  id?: number;
  userId: number;
  packageId: number;
  bookingDate: string;
  address: string;
  city: string;
  totalPrice: number | string;
  paymentMethod: string;
  status?: 'pending' | 'confirmed' | 'rejected';
  notes?: string;
  created_at?: string;

  // Explicitly typed sub-objects mapped from the optimized administrative ledger
  user?: {
    id: number;
    name: string;
    email: string;
    phone: string;
    role: string;
    isActive: boolean;
    isOnline: boolean;
    accountStatus: string;
    defaultAddress?: string;
    defaultCity?: string;
    defaultAdharNo?: string;
  };
  package?: {
    id: number;
    title: string;
    description: string;
    price: number;
    duration_hours: number;
    max_people: number;
    coverImage: string;
  };
}
export interface LiveStream {
  id?: number;
  title: string;
  description: string;
  youtube_url?: string;
  image?: string;           // Image path string returned from backend upload
  created_at?: string;
  updated_at?: string;
}

@Injectable({
  providedIn: 'root'
})
export class LiveService {
  private apiUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient) { }

  // ==========================================
  // SECTION 1: LIVE PACKAGES
  // ==========================================

  /** Get All Active Live Packages */
  getAllPackages(): Observable<LivePackage[]> {
    return this.http.get<LivePackage[]>(`${this.apiUrl}/live-packages`);
  }

  /** Get Single Package Details */
  getPackageById(id: number): Observable<LivePackage> {
    return this.http.get<LivePackage>(`${this.apiUrl}/live-packages/${id}`);
  }

  /** Create New Live Package (Admin Only) */
  createPackage(packageData: LivePackage): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/live-packages`, packageData);
  }

  /** Update Live Package (Admin Only) */
  updatePackage(id: number, packageData: LivePackage): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/live-packages/${id}`, packageData);
  }

  /** Delete / Deactivate Package (Admin Only) */
  deletePackage(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/live-packages/${id}`);
  }

  // ==========================================
  // SECTION 2: LIVE BOOKINGS
  // ==========================================

  /** Process New Booking (User) */
  createBooking(bookingData: LiveBooking): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/live-bookings`, bookingData);
  }

  /** Get My Bookings (User) */
  getMyBookings(): Observable<LiveBooking[]> {
    return this.http.get<LiveBooking[]>(`${this.apiUrl}/live-bookings/my`);
  }

  /** Get All Bookings (Admin Only) */
  getAllBookings(): Observable<LiveBooking[]> {
    return this.http.get<LiveBooking[]>(`${this.apiUrl}/live-bookings`);
  }

  /** Confirm Booking (Admin Only) */
  confirmBooking(bookingId: number): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/live-bookings/${bookingId}/confirm`, {});
  }

  /** Reject / Cancel Booking (Admin Only) */
  rejectBooking(bookingId: number): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/live-bookings/${bookingId}/reject`, {});
  }

  // ==========================================
  // SECTION 3: LIVE STREAMS (/lives)
  // ==========================================

  /** Fetch all deployed live stream broadcasts */
  getAllLives(): Observable<LiveStream[]> {
    return this.http.get<LiveStream[]>(`${this.apiUrl}/lives`);
  }

  /** 
   * Package payload into multipart form-data to safely transport 
   * text elements alongside binary image assets to the upload engine.
   */
  addLive(data: Partial<LiveStream>, imageFile?: File): Observable<any> {
    const formData = new FormData();

    formData.append('title', data.title || '');
    formData.append('description', data.description || '');

    if (data.youtube_url) {
      formData.append('youtube_url', data.youtube_url);
    }

    if (imageFile) {
      formData.append('image', imageFile);
    }

    return this.http.post<any>(`${this.apiUrl}/lives/add`, formData);
  }

  /** Delete a live stream entry from database indexes */
  deleteLive(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/lives/delete/${id}`);
  }
}