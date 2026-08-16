import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LiveService {

  private apiUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient) { }

  // ==================== LIVE CONTENT ====================
  getAllLives(): Observable<any> {
    return this.http.get(`${this.apiUrl}/lives`);
  }

  // ==================== LIVE PACKAGES ====================

  /** Get all active live packages */
  getAllPackages(): Observable<any> {
    return this.http.get(`${this.apiUrl}/live-packages`);
  }

  /** Get single package details by ID */
  getPackageById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/live-packages/${id}`);
  }

  // ==================== LIVE BOOKINGS ====================

  /** Create new live package booking */
  createBooking(bookingData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/live-bookings`, bookingData);
  }

  /** Get authenticated user's bookings */
  getMyBookings(): Observable<any> {
    return this.http.get(`${this.apiUrl}/live-bookings/my`);
  }
}