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

  private readonly adminService = inject(AdminService);
  private readonly cameraService = inject(CameraService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroy$ = new Subject<void>();

  private notificationSound?: HTMLAudioElement;

  /* Signals */
  readonly adminUser = this.adminService.currentAdmin;
  readonly stats = this.adminService.dashboardStats;
  private _ordersRaw = signal<any[]>([]);

  readonly isLoading = signal<boolean>(true);
  readonly isUpdating = signal<boolean>(false);
  readonly highlightedOrderId = signal<number | null>(null);

  /* Computed Signals */
  readonly recentOrders = computed(() => this._ordersRaw().slice(0, 15));
  readonly totalOrdersCount = computed(() => this._ordersRaw().length);

  readonly monthlyRevenue = computed(() => this.stats()?.monthlyRevenue || 0);
  readonly deliveredCount = computed(() => this.stats()?.rentals?.delivered || 0);
  readonly cancelledOrdersCount = computed(() => this.stats()?.rentals?.cancelled || 0);

  readonly displayedColumns: string[] = ['select', 'gear', 'client', 'payment', 'amount', 'status', 'complete', 'actions'];

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.notificationSound = new Audio('assets/sounds/notification.mp3');
    }
  }

  ngOnInit(): void {
    this.refreshAllData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  refreshAllData(): void {
    this.isLoading.set(true);
    this.cdr.detectChanges();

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
              statusLabel: this.getStatusLabel(o.status),
              Camera: this.resolveImages(o.Camera)
            }));
            this._ordersRaw.set(processed);
            this.cdr.detectChanges();
          }
        }
      });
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
              orders.map(o => o.id === orderId ? {
                ...o,
                status: normalizedStatus,
                statusLabel: this.getStatusLabel(normalizedStatus)
              } : o)
            );
            this.triggerFlash(orderId);
            if (['delivered', 'returned'].includes(normalizedStatus)) {
              this.playAlert();
            }
          }
        }
      });
  }

  toggleComplete(orderId: number, event: any): void {
    const newStatus = event.checked ? 'delivered' : 'confirmed';
    this.updateStatus(orderId, newStatus);
  }

  getStatusClass(status: string): string {
    const s = status?.toLowerCase() || '';
    switch (s) {
      case 'delivered': return 'status-delivered';
      case 'returned': return 'status-returned';
      case 'shipped': return 'status-shipped';
      case 'confirmed': return 'status-confirmed';
      case 'cancel':
      case 'cancelled': return 'status-cancelled';
      default: return 'status-pending';
    }
  }

  private getStatusLabel(status: string): string {
    const s = status?.toLowerCase() || '';
    const map: any = {
      pending: 'Pending',
      new: 'New Request',
      confirmed: 'Confirmed',
      shipped: 'Shipped',
      delivered: 'Delivered',
      returned: 'Returned',
      cancel: 'Cancelled',
      cancelled: 'Cancelled'
    };
    return map[s] || s.toUpperCase();
  }

  private resolveImages(camera: any) {
    if (!camera) return camera;
    if (!camera.images || camera.images.length === 0) {
      return {
        ...camera,
        images: [{ url: 'assets/images/placeholder-camera.jpg', isPrimary: true }]
      };
    }
    // Formats URLs using the built-in relative asset transformer
    camera.images = camera.images.map((img: any) => ({
      ...img,
      url: img.url ? img.url : 'assets/images/placeholder-camera.jpg'
    }));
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

  exportToCSV(): void {
    const orders = this._ordersRaw();
    const headers = 'ID,Asset,Qty,Client,Payment,Fulfillment,Price,Status,Start Date,End Date\n';
    const rows = orders.map(o =>
      `${o.id},"${o.Camera?.name || 'Unknown'}",${o.quantity || 1},"${o.user?.name || 'Unknown'}","${o.paymentMethod || 'N/A'}","${o.fulfillmentMethod || 'N/A'}",${o.totalPrice || 0},${o.status.toUpperCase()},"${o.rentalStartDate}","${o.rentalEndDate}"`
    ).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Logistics_Report_${new Date().getTime()}.csv`;
    link.click();
  }
}