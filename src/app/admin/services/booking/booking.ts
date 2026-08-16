import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';

export type BookingStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface Booking {
  id: number;
  eventDate: string;
  eventLocation: string;
  specialRequirements?: string;
  status: BookingStatus;
  userId: number;
  packageId: number;
  createdAt?: string;
  updatedAt?: string;
  user?: {
    name: string;
    email: string;
    phone: string;
  };
  package?: {
    title: string;
    price: number;
    coverImage: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private http = inject(HttpClient);
  // Base resource path mapped directly to handleBookingRoute engine
  private readonly apiUrl = `${environment.apiUrl}/bookings`;

  /**
   * Safe baseline fallback configurations.
   * Note: Tokens are managed dynamically by the authInterceptor below, 
   * but Content-Type remains structured here.
   */
  private getOptionsHeaders() {
    return {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    };
  }

  // ==========================================
  // ADMIN OPERATIONS
  // ==========================================

  /** * GET /api/bookings/all 
   */
  getAllBookings(): Observable<{ success: boolean; data: Booking[] }> {
    return this.http.get<{ success: boolean; data: Booking[] }>(
      `${this.apiUrl}/all`,
      this.getOptionsHeaders()
    ).pipe(catchError(this.handleError));
  }

  /** * PATCH /api/bookings/status/:id 
   */
  updateBookingStatus(id: number, status: BookingStatus): Observable<{ success: boolean; message: string }> {
    return this.http.patch<{ success: boolean; message: string }>(
      `${this.apiUrl}/status/${id}`,
      { status },
      this.getOptionsHeaders()
    ).pipe(catchError(this.handleError));
  }

  /** * DELETE /api/bookings/:id 
   */
  deleteBooking(id: number): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(
      `${this.apiUrl}/${id}`,
      this.getOptionsHeaders()
    ).pipe(catchError(this.handleError));
  }

  // ==========================================
  // USER OPERATIONS
  // ==========================================

  /** * POST /api/bookings/book 
   */
  createBooking(bookingData: Partial<Booking>): Observable<{ success: boolean; data: Booking }> {
    return this.http.post<{ success: boolean; data: Booking }>(
      `${this.apiUrl}/book`,
      bookingData,
      this.getOptionsHeaders()
    ).pipe(catchError(this.handleError));
  }

  /** * GET /api/bookings/my-bookings 
   */
  getMyBookings(): Observable<{ success: boolean; data: Booking[] }> {
    return this.http.get<{ success: boolean; data: Booking[] }>(
      `${this.apiUrl}/my-bookings`,
      this.getOptionsHeaders()
    ).pipe(
      retry(1),
      catchError(this.handleError)
    );
  }

  // ==========================================
  // ERROR HANDLER
  // ==========================================

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An unexpected error occurred';

    if (error.error instanceof ErrorEvent) {
      // Client-side framework fault
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Backend api gateway failures
      switch (error.status) {
        case 401:
          errorMessage = 'Session expired. Please log in again.';
          break;
        case 403:
          errorMessage = 'Access Denied: Admin privileges required.';
          break;
        case 405:
          errorMessage = 'Method Not Allowed: Check endpoint routing configuration mapping rules.';
          break;
        case 0:
          errorMessage = 'Server Unreachable or CORS Preflight Failed. Verify PATCH response configurations.';
          break;
        default:
          errorMessage = error.error?.message || `Server Error: ${error.status}`;
      }
    }

    console.error(`[BookingService Failure] ${errorMessage}`, error);
    return throwError(() => new Error(errorMessage));
  }
}