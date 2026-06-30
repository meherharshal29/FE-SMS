import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface PackageImage {
  id: number;
  url: string;
}

export interface Package {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  coverImage: string;
  images: PackageImage[];
  includesDrone?: boolean;
  includesCandid?: boolean;
  includesCinematicVideo?: boolean;
  includesTraditionalVideo?: boolean;
  features?: string[];
  deliverables?: string[];
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PackageService {
  private apiUrl: string;

  constructor(private http: HttpClient) {
    // 👇 FAILSAFE: Agar environment me galat text aa raha ho, toh use manually runtime par sahi kar dega
    let base = environment.apiUrl || 'https://smartmedialivesolution.com/sms-api/api';
    if (base.includes('apiurl:') || base.includes('smartmediasolution.com')) {
      base = 'https://smartmedialivesolution.com/sms-api/api';
    }
    this.apiUrl = `${base}/packages`;
  }

  /**
   * GET ALL PACKAGES
   */
  getActivePackages(category?: string): Observable<Package[]> {
    let params = new HttpParams();
    if (category && category !== 'All') {
      params = params.set('category', category);
    }

    return this.http.get<ApiResponse<Package[]>>(this.apiUrl, { params })
      .pipe(
        map(response => {
          const packages = response.data || [];
          return packages.map(pkg => ({
            ...pkg,
            images: pkg.images || []
          }));
        }),
        catchError(this.handleError)
      );
  }

  /**
   * GET SINGLE PACKAGE BY ID
   */
  getPackageById(id: string | number): Observable<Package> {
    return this.http.get<ApiResponse<Package>>(`${this.apiUrl}/${id}`)
      .pipe(
        map(response => {
          const pkg = response.data;
          if (!pkg) throw new Error('Package data missing from response');
          return {
            ...pkg,
            images: pkg.images || []
          };
        }),
        catchError(this.handleError)
      );
  }

  /**
   * BOOK A PACKAGE
   */
  bookPackage(bookingData: any): Observable<ApiResponse<any>> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/book`, bookingData, { headers })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: any) {
    let errorMessage = 'Unknown Server Error';
    if (typeof ErrorEvent !== 'undefined' && error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message || error.error?.message}`;
    }
    console.error('PackageService Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}