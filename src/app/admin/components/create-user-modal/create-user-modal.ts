// create-user-modal.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { ToastrService } from 'ngx-toastr';
import { AdminService } from '../../services/admin/admin';

@Component({
  selector: 'app-create-user-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatCheckboxModule],
  template: `
    <h2 mat-dialog-title>Create New User</h2>
    <mat-dialog-content>
      <form #userForm="ngForm">
        <mat-form-field appearance="fill" class="w-100 mb-3">
          <mat-label>Full Name</mat-label>
          <input matInput [(ngModel)]="name" name="name" required>
        </mat-form-field>

        <mat-form-field appearance="fill" class="w-100 mb-3">
          <mat-label>Email Address</mat-label>
          <input matInput type="email" [(ngModel)]="email" name="email" required>
        </mat-form-field>

        <mat-form-field appearance="fill" class="w-100 mb-3">
          <mat-label>Aadhaar Number (defaultAdharNo)</mat-label>
          <input matInput [(ngModel)]="defaultAdharNo" name="defaultAdharNo" 
                 placeholder="123456789012" maxlength="12">
        </mat-form-field>

        <mat-form-field appearance="fill" class="w-100 mb-3">
          <mat-label>Password</mat-label>
          <input matInput type="password" [(ngModel)]="password" name="password" required minlength="6">
        </mat-form-field>

        <mat-form-field appearance="fill" class="w-100 mb-3">
          <mat-label>Phone Number</mat-label>
          <input matInput [(ngModel)]="phone" name="phone">
        </mat-form-field>

        <mat-form-field appearance="fill" class="w-100 mb-3">
          <mat-label>Role</mat-label>
          <mat-select [(ngModel)]="role" name="role">
            <mat-option value="user">User</mat-option>
            <mat-option value="admin">Admin</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-checkbox [(ngModel)]="isActive" name="isActive">Active Account</mat-checkbox>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-raised-button color="primary" 
              [disabled]="!name || !email || !password || password.length < 6"
              (click)="onCreate()">
        Create User
      </button>
    </mat-dialog-actions>
  `
})
export class CreateUserModalComponent {
  private dialogRef = inject(MatDialogRef<CreateUserModalComponent>);
  private adminService = inject(AdminService);
  private toastr = inject(ToastrService);

  name = '';
  email = '';
  defaultAdharNo = '';     // ← Updated
  password = '';
  phone = '';
  role = 'user';
  isActive = true;

  onCreate(): void {
    const payload = {
      name: this.name.trim(),
      email: this.email.trim().toLowerCase(),
      defaultAdharNo: this.defaultAdharNo.trim() || null,
      password: this.password,
      phone: this.phone.trim() || undefined,
      role: this.role,
      isActive: this.isActive
    };

    this.adminService.createUser(payload).subscribe({
      next: () => {
        this.toastr.success('User created successfully!');
        this.dialogRef.close(true);
      },
      error: (err) => this.toastr.error(err.error?.message || 'Failed to create user')
    });
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}