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
  includesDrone?: boolean | number;
  includesCandid?: boolean | number;
  includesCinematicVideo?: boolean | number;
  includesTraditionalVideo?: boolean | number;
  includesPreWedding?: boolean | number;
  includesLiveStreaming?: boolean | number;
  includesCrane?: boolean | number;
  includesLedWall?: boolean | number;
  albumDetails?: string | any;
  deliverables?: string | string[];
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  packageId?: number;
}

@Injectable({
  providedIn: 'root'
})
export class PackageService {
  private apiUrl: string;

  constructor(private http: HttpClient) {
    let base = environment.apiUrl || 'https://smartmedialivesolution.com/sms-api/api';
    if (base.includes('apiurl:') || base.includes('smartmediasolution.com')) {
      base = 'https://smartmedialivesolution.com/sms-api/api';
    }
    this.apiUrl = `${base}/packages`;
  }

  /**
   * Helper to normalize dynamic properties coming from backend raw queries
   */
  private normalizePackage(pkg: any): Package {
    const toBool = (val: any) => val === true || val === 1 || val === '1';

    let parsedDeliverables: string[] = [];
    if (pkg.deliverables) {
      try {
        parsedDeliverables = typeof pkg.deliverables === 'string' ? JSON.parse(pkg.deliverables) : pkg.deliverables;
      } catch (e) {
        parsedDeliverables = [];
      }
    }

    return {
      ...pkg,
      images: pkg.images || [],
      includesDrone: toBool(pkg.includesDrone),
      includesCandid: toBool(pkg.includesCandid),
      includesCinematicVideo: toBool(pkg.includesCinematicVideo),
      includesTraditionalVideo: toBool(pkg.includesTraditionalVideo),
      includesPreWedding: toBool(pkg.includesPreWedding),
      includesLiveStreaming: toBool(pkg.includesLiveStreaming),
      includesCrane: toBool(pkg.includesCrane),
      includesLedWall: toBool(pkg.includesLedWall),
      deliverables: parsedDeliverables
    };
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
          return packages.map(pkg => this.normalizePackage(pkg));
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
          if (!response || !response.data) throw new Error('Package data missing from response');
          return this.normalizePackage(response.data);
        }),
        catchError(this.handleError)
      );
  }

  /**
   * CREATE NEW PACKAGE (Admin - Supports 1 to 10 image uploads via FormData)
   */
  createPackage(formData: FormData): Observable<ApiResponse<any>> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/create`, formData, { headers })
      .pipe(catchError(this.handleError));
  }

  /**
   * UPDATE EXISTING PACKAGE (Admin - Natively overrides fields / manages payload synchronization)
   */
  updatePackage(id: number | string, formData: FormData): Observable<ApiResponse<any>> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    // We use standard POST payload architecture routing for multi-part boundary compliance
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/update/${id}`, formData, { headers })
      .pipe(catchError(this.handleError));
  }

  /**
   * DELETE PACKAGE
   */
  deletePackage(id: number | string): Observable<ApiResponse<any>> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/delete/${id}`, { headers })
      .pipe(catchError(this.handleError));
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
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      const serverMessage = error.error?.message || error.message;
      errorMessage = serverMessage ? serverMessage : `Status Code: ${error.status}`;
    }
    console.error('PackageService Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}