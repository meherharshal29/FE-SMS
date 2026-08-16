import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, retry } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PackageService {
  private apiUrl = `${environment.apiUrl}/packages`;
  private http = inject(HttpClient);

  private getAuthHeaders() {
    const token = localStorage.getItem('adminToken') || localStorage.getItem('token');

    return {
      headers: new HttpHeaders({
        'Authorization': token ? `Bearer ${token}` : ''
      })
    };
  }

  createPackage(data: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/create`, data, this.getAuthHeaders()).pipe(
      retry(1),
      catchError(this.handleError)
    );
  }

  getAllPackages(): Observable<any> {
    return this.http.get(this.apiUrl).pipe(catchError(this.handleError));
  }

  getPackageById(id: number | string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`).pipe(catchError(this.handleError));
  }

  updatePackage(id: number | string, data: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/update/${id}`, data, this.getAuthHeaders())
      .pipe(catchError(this.handleError));
  }

  deletePackage(id: number | string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/delete/${id}`, this.getAuthHeaders())
      .pipe(catchError(this.handleError));
  }

  // Optional: Delete single image
  deletePackageImage(packageId: number, imageId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${packageId}/images/${imageId}`, this.getAuthHeaders())
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse) {
    console.error('API Error:', error);

    let errorMsg = 'An unknown error occurred!';

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMsg = error.error.message;
    } else {
      // Server-side error
      errorMsg = error.error?.message || `Server Error: ${error.status}`;
    }

    return throwError(() => new Error(errorMsg));
  }
}