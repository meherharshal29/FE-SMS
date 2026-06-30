import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, map, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

// --- Interfaces ---

export interface CameraSpecifications {
    resolution?: string;
    sensorType?: string;
    isoRange?: string;
    videoResolution?: string;
    lensMount?: string;
    dynamicRange?: string;
    weight?: string;
    dimensions?: string;
    [key: string]: string | undefined;
}

export interface CameraImage {
    id?: number;
    url: string;
    isPrimary?: boolean;
}

export interface Category {
    id: number;
    name: string;
    description?: string;
}

export interface Camera {
    id: number;
    name: string;
    brand: string;
    modelNumber?: string;
    description: string;
    pricePerDay: number;
    status?: 'active' | 'maintenance' | 'retired';
    specifications?: CameraSpecifications;
    images?: CameraImage[];
    categoryId: number;
    category?: Category;
    avgRating?: number;
    totalReviews?: number;
    displayImage?: string;
}

interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
}

@Injectable({
    providedIn: 'root'
})
export class CameraService {
    private http = inject(HttpClient);
    private readonly apiUrl: string;
    private readonly categoryUrl: string;
    private readonly backendUrl: string;

    constructor() {
        // 👇 FAILSAFE OVERRIDE: Agar configuration links missing ho toh direct live environment subfolder map lag jayega
        let baseApi = environment.apiUrl || 'https://smartmedialivesolution.com/sms-api/api';
        let baseServer = environment.serverUrl || 'https://smartmedialivesolution.com/sms-api/';

        // Strict filters targeting typos
        if (!baseApi.includes('/sms-api/') || baseApi.includes('smartmediasolution.com/')) {
            baseApi = 'https://smartmedialivesolution.com/sms-api/api';
        }
        if (!baseServer.includes('/sms-api/') || baseServer.includes('smartmediasolution.com/')) {
            baseServer = 'https://smartmedialivesolution.com/sms-api/';
        }

        this.apiUrl = `${baseApi}/cameras`;
        this.categoryUrl = `${baseApi}/categories`;
        this.backendUrl = baseServer;
    }

    /**
     * Helper: Generate Admin Auth Headers
     */
    private getAuthHeaders(): HttpHeaders {
        const token = localStorage.getItem('adminToken');
        return new HttpHeaders({
            'Authorization': token ? `Bearer ${token}` : ''
        });
    }

    /**
     * Helper: Normalize Camera Data
     */
    private transformCameraData(camera: Camera): Camera {
        if (camera.images && Array.isArray(camera.images) && camera.images.length > 0) {
            camera.images.forEach(img => {
                img.url = this.getPrivateImageUrl(img.url);
            });

            const primary = camera.images.find(i => i.isPrimary);
            camera.displayImage = primary ? primary.url : camera.images[0].url;
        } else {
            camera.displayImage = this.getPrivateImageUrl(undefined);
        }

        if (typeof camera.specifications === 'string') {
            try {
                camera.specifications = JSON.parse(camera.specifications);
            } catch (e) {
                camera.specifications = {};
            }
        }
        return camera;
    }

    // ==========================================
    // 1. CATEGORY METHODS
    // ==========================================

    getCategories(): Observable<ApiResponse<Category[]>> {
        return this.http.get<ApiResponse<Category[]>>(this.categoryUrl);
    }

    // ==========================================
    // 2. CAMERA CRUD METHODS
    // ==========================================

    getAllCameras(filters: any = {}): Observable<ApiResponse<Camera[]>> {
        let params = new HttpParams();

        Object.keys(filters).forEach(key => {
            const value = filters[key];
            if (value !== null && value !== undefined && value !== '') {
                params = params.set(key, value.toString());
            }
        });

        return this.http.get<ApiResponse<Camera[]>>(this.apiUrl, { params }).pipe(
            map(response => {
                if (response.success && response.data) {
                    response.data = response.data.map(camera => this.transformCameraData(camera));
                }
                return response;
            }),
            catchError(err => throwError(() => err))
        );
    }

    getCameraById(id: string | number): Observable<ApiResponse<Camera>> {
        return this.http.get<ApiResponse<Camera>>(`${this.apiUrl}/${id}`).pipe(
            map(res => {
                if (res.success && res.data) {
                    res.data = this.transformCameraData(res.data);
                }
                return res;
            }),
            catchError(err => throwError(() => err))
        );
    }

    addCamera(formData: FormData): Observable<ApiResponse<Camera>> {
        return this.http.post<ApiResponse<Camera>>(
            `${this.apiUrl}/add`,
            formData,
            { headers: this.getAuthHeaders() }
        );
    }

    updateCamera(id: string | number, formData: FormData): Observable<ApiResponse<any>> {
        return this.http.put<ApiResponse<any>>(
            `${this.apiUrl}/update-full/${id}`,
            formData,
            { headers: this.getAuthHeaders() }
        );
    }

    deleteCamera(id: string | number): Observable<ApiResponse<any>> {
        return this.http.delete<ApiResponse<any>>(
            `${this.apiUrl}/delete/${id}`,
            { headers: this.getAuthHeaders() }
        );
    }

    // ==========================================
    // 3. UTILITY METHODS
    // ==========================================

    getPrivateImageUrl(relativePath: string | undefined): string {
        if (!relativePath) return 'https://placehold.co/600x600?text=No+Image';

        if (relativePath.startsWith('http')) return relativePath;

        let cleanPath = relativePath.replace(/\\/g, '/');
        if (cleanPath.includes('uploads/')) {
            cleanPath = cleanPath.substring(cleanPath.indexOf('uploads/'));
        }

        const finalPath = cleanPath.startsWith('/') ? cleanPath.substring(1) : cleanPath;
        const base = this.backendUrl.endsWith('/') ? this.backendUrl.slice(0, -1) : this.backendUrl;

        return `${base}/${finalPath}`;
    }
}