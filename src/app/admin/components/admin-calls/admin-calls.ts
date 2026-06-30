import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { MaterialModule } from '../../../shared/material/material-module';
import { AdminCallsService, CallRequest } from '../../services/admin-calls/admin-calls';
@Component({
  selector: 'app-admin-calls',
  standalone: true,
  imports: [
    CommonModule,
    MaterialModule
  ],
  templateUrl: './admin-calls.html',
  styleUrl: './admin-calls.scss'
})
export class AdminCallsComponent implements OnInit {
  private callService = inject(AdminCallsService);
  private toast = inject(ToastrService);

  callRequests = signal<CallRequest[]>([]);
  isLoading = signal(false);

  // Table columns
  displayedColumns: string[] = ['id', 'user', 'contact', 'subject', 'status', 'actions'];

  ngOnInit(): void {
    this.loadCalls();
  }

  loadCalls(): void {
    this.isLoading.set(true);
    this.callService.getCallRequests().subscribe({
      next: (res) => {
        this.callRequests.set(res.data);
        this.isLoading.set(false);
      },
      error: () => {
        this.toast.error('Failed to load call requests');
        this.isLoading.set(false);
      }
    });
  }

  updateStatus(id: number, status: string): void {
    this.callService.updateCallStatus(id, status).subscribe({
      next: (res) => {
        this.toast.success(`Request marked as ${status}`);
        this.loadCalls(); // Refresh data
      },
      error: () => this.toast.error('Failed to update status')
    });
  }
}