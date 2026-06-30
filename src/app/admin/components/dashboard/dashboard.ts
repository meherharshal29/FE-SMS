import { Component, OnInit, OnDestroy, inject, signal, computed, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DecimalPipe, UpperCasePipe, isPlatformBrowser } from '@angular/common';
import { Subject, finalize, takeUntil } from 'rxjs';
import { MaterialModule } from '../../../shared/material/material-module';
import { AdminService } from '../../services/admin/admin';
import { CameraService } from '../../services/camera/camera';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, DecimalPipe, UpperCasePipe, MaterialModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class DashboardComponent implements OnInit, OnDestroy {
  // Service Injection
  private readonly adminService = inject(AdminService);
  private readonly cameraService = inject(CameraService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly cdr = inject(ChangeDetectorRef); // Injected ChangeDetectorRef for view sync stability
  private readonly destroy$ = new Subject<void>();

  private notificationSound?: HTMLAudioElement;

  /* --- Signals (State) --- */
  readonly adminUser = this.adminService.currentAdmin;
  readonly stats = this.adminService.dashboardStats;
  private _ordersRaw = signal<any[]>([]);

  readonly totalCameras = signal<number>(0);
  readonly isLoading = signal<boolean>(true);
  readonly isUpdating = signal<boolean>(false);
  readonly highlightedOrderId = signal<number | null>(null);

  /* --- Computed Logic --- */
  readonly recentOrders = computed(() => this._ordersRaw().slice(0, 10));
  readonly totalOrdersCount = computed(() => this._ordersRaw().length);

  // Financial Badges
  readonly monthlyRevenue = computed(() => this.stats()?.monthlyRevenue || 0);

  // Logistics Badges
  readonly deliveredCount = computed(() => this.stats()?.rentals?.delivered || 0);
  readonly cancelledOrdersCount = computed(() => this.stats()?.rentals?.cancelled || 0);

  // Layout Columns Config Table Mappings
  readonly displayedColumns: string[] = ['select', 'gear', 'client', 'payment', 'amount', 'status', 'complete', 'actions'];

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.notificationSound = new Audio('assets/sounds/notification.mp3');
    }
  }

  ngOnInit(): void {
    this.refreshAllData();
    this.fetchCameraCount();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /* --- Data Operations --- */

  refreshAllData(): void {
    this.isLoading.set(true);
    this.cdr.detectChanges(); // Sync loading layout state securely

    this.adminService.getDashboard()
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.isLoading.set(false);
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (res) => {
          if (res.success && res.orders) {
            const processed = res.orders.map((o: any) => ({
              ...o,
              isNew: this.checkIfRecent(o.created_at || o.createdAt),
              Camera: this.resolveImages(o.Camera) // Uses the simplified clean absolute mapper
            }));
            this._ordersRaw.set(processed);
            this.cdr.detectChanges();
          }
        }
      });
  }

  toggleComplete(orderId: number, event: any): void {
    const newStatus = event.checked ? 'delivered' : 'confirmed';
    this.updateStatus(orderId, newStatus);
  }

  updateStatus(orderId: number, status: string): void {
    const normalizedStatus = status.toLowerCase();
    this.isUpdating.set(true);
    this.cdr.detectChanges();

    this.adminService.updateOrderStatus(orderId, normalizedStatus)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.isUpdating.set(false);
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (res) => {
          if (res.success) {
            this._ordersRaw.update(orders =>
              orders.map(o => o.id === orderId ? { ...o, status: normalizedStatus } : o)
            );
            this.triggerFlash(orderId);
            if (normalizedStatus === 'delivered' || normalizedStatus === 'returned') {
              this.playAlert();
            }
            this.cdr.detectChanges();
          }
        }
      });
  }

  /* --- UI Helpers --- */

  getStatusClass(status: string): string {
    const s = status?.toLowerCase() || '';
    switch (s) {
      case 'delivered': return 'status-delivered';
      case 'returned': return 'status-returned';
      case 'shipped': return 'status-shipped';
      case 'confirmed':
      case 'confirm': return 'status-confirmed';
      case 'cancel':
      case 'cancelled': return 'status-cancelled';
      default: return 'status-pending';
    }
  }

  getPaymentIcon(method: string): string {
    const m = method?.toLowerCase() || '';
    switch (m) {
      case 'cod': return 'payments';
      case 'upi': return 'qr_code_2';
      case 'card': return 'credit_card';
      case 'net_banking':
      case 'netbanking': return 'account_balance';
      default: return 'help_outline';
    }
  }

  getPaymentLabel(method: string): string {
    const m = method?.toLowerCase() || '';
    return m === 'cod' ? 'CASH' : m.toUpperCase().replace('_', ' ');
  }

  /**
   * FIXED: The backend handles full URL serialization natively now.
   * This logic maps cleanly without double-prefixing URLs.
   */
  private resolveImages(camera: any) {
    if (!camera) return camera;
    if (!camera.images || camera.images.length === 0) {
      return {
        ...camera,
        images: [{ url: 'assets/images/placeholder-camera.jpg', isPrimary: true }]
      };
    }
    return camera;
  }

  private triggerFlash(id: number): void {
    this.highlightedOrderId.set(id);
    this.cdr.detectChanges();
    setTimeout(() => {
      this.highlightedOrderId.set(null);
      this.cdr.detectChanges();
    }, 2000);
  }

  private checkIfRecent(date: string): boolean {
    if (!date) return false;
    const diff = (new Date().getTime() - new Date(date).getTime()) / (1000 * 60);
    return diff < 5;
  }

  private playAlert(): void {
    this.notificationSound?.play().catch(() => { });
  }

  fetchCameraCount(): void {
    this.cameraService.getAllCameras()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          if (res.success && res.data) {
            this.totalCameras.set(res.data.length);
            this.cdr.detectChanges();
          }
        },
        error: (err) => {
          console.error('Failed to load camera metrics:', err);
        }
      });
  }

  exportToCSV(): void {
    const orders = this._ordersRaw();
    const headers = 'ID,Asset,Client,Payment,Price,Status,Date\n';
    const rows = orders.map(o =>
      `${o.id},"${o.Camera?.name || 'Unknown'}", "${o.user?.name || 'Unknown'}", "${o.paymentMethod?.toUpperCase() || 'N/A'}", ${o.totalPrice || 0}, ${o.status.toUpperCase()}, ${o.createdAt || o.created_at}`
    ).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Logistics_Report_${new Date().getTime()}.csv`;
    link.click();
  }
}