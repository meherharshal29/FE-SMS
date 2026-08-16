import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
export interface LivePackage {
  id: number;
  name: string;
  description: string;
  price: number;
  duration_hours: number;
  max_people: number;
  image?: string;
}

export interface LiveBooking {
  id?: number;
  packageId: number;
  bookingDate: string;
  address: string;
  city: string;
  adharNumber: string;
  paymentMethod: 'cod' | 'online';
  notes?: string;
  totalPrice?: number;
  packageName?: string;
  status?: string;
}
@Injectable({
  providedIn: 'root'
})
export class LiveBookingService {

  private apiBase = 'http://localhost:8000/api'; // Update with your actual API URL

  constructor(private http: HttpClient) { }

  getAllPackages(): Observable<any> {
    return this.http.get(`${this.apiBase}/live-packages`);
  }

  getPackageById(id: number): Observable<any> {
    return this.http.get(`${this.apiBase}/live-packages/${id}`);
  }

  createBooking(booking: LiveBooking): Observable<any> {
    return this.http.post(`${this.apiBase}/live-bookings`, booking);
  }

  getMyBookings(): Observable<any> {
    return this.http.get(`${this.apiBase}/live-bookings/my`);
  }
}