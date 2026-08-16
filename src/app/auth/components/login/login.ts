import { Component, inject, signal } from '@angular/core';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NgxUiLoaderModule, NgxUiLoaderService } from 'ngx-ui-loader';
import { ToastrService } from 'ngx-toastr';

import { LoaderService } from '../../../services/loader/loader';
import { AuthService } from '../../services/auth';
import { LoaderComponent } from "../../../components/loader/loader";

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule, NgxUiLoaderModule, LoaderComponent],
  templateUrl: './login.html',
  styleUrls: ['./login.scss']
})
export class LoginComponent {

  // Form Signals
  email = signal<string>('');
  password = signal<string>('');
  otp = signal<string>('');
  loginMode = signal<'password' | 'otp'>('password');
  showOtpInput = signal<boolean>(false);
  showPassword = signal<boolean>(false);

  // Services
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toastr = inject(ToastrService);
  private ngxService = inject(NgxUiLoaderService);
  private loaderService = inject(LoaderService);

  // ====================== PASSWORD LOGIN ======================
  loginWithPassword(): void {
    const email = this.email().trim();
    const password = this.password().trim();

    if (!email || !password) {
      this.toastr.warning('Email and Password are required');
      return;
    }

    this.ngxService.start();

    this.authService.login({ email, password }).subscribe({
      next: (res) => {
        this.ngxService.stop();
        if (res?.success && res?.token) {
          this.handleSuccessfulLogin(res);
        } else {
          this.toastr.error(res?.message || 'Login failed');
        }
      },
      error: (err) => {
        this.ngxService.stop();
        const msg = err?.error?.message || 'Invalid email or password';
        this.toastr.error(msg);
      }
    });
  }

  // ====================== OTP LOGIN ======================
  requestOtp(): void {
    const email = this.email().trim();
    if (!email || !this.isValidEmail(email)) {
      this.toastr.warning('Please enter a valid email');
      return;
    }

    this.ngxService.start();

    this.authService.sendOtp(email).subscribe({
      next: (res) => {
        this.ngxService.stop();
        if (res?.success) {
          this.showOtpInput.set(true);
          this.toastr.success('OTP sent to your email');
        } else {
          this.toastr.error(res?.message || 'Failed to send OTP');
        }
      },
      error: (err) => {
        this.ngxService.stop();
        this.toastr.error(err?.error?.message || 'Failed to send OTP');
      }
    });
  }

  verifyOtp(): void {
    const code = this.otp().trim();
    if (code.length !== 6) {
      this.toastr.warning('Please enter 6-digit OTP');
      return;
    }

    this.ngxService.start();

    this.authService.verifyOtp(this.email().trim(), code).subscribe({
      next: (res) => {
        this.ngxService.stop();
        if (res?.success && res?.token) {
          this.handleSuccessfulLogin(res);
        } else {
          this.toastr.error(res?.message || 'Invalid OTP');
        }
      },
      error: (err) => {
        this.ngxService.stop();
        this.toastr.error(err?.error?.message || 'Invalid or expired OTP');
      }
    });
  }

  // ====================== SUCCESS HANDLER (FIXED) ======================
  private async handleSuccessfulLogin(res: any): Promise<void> {
    // Save authentication details locally
    if (res.token) localStorage.setItem('token', res.token);
    if (res.user) localStorage.setItem('user', JSON.stringify(res.user));

    const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';

    // 1. Kick off the custom progress bar counter (0% -> 95%)
    this.loaderService.start();

    // 2. Clear out ngx background indicators if still running anywhere
    this.ngxService.stopAll();

    // 3. Animate rest of the track smoothly (95% -> 100%) and capture completion
    await this.loaderService.animateTo100();

    // 4. Progress bar hit true 100% complete! Reset states and execute routing
    this.loaderService.reset();
    this.toastr.success('Login Successful!', 'Welcome Back');
    this.router.navigateByUrl(returnUrl);
  }

  // ====================== UTILITIES ======================
  toggleMode(mode: 'password' | 'otp'): void {
    this.loginMode.set(mode);
    this.showOtpInput.set(false);
    this.password.set('');
    this.otp.set('');
  }

  togglePasswordVisibility(): void {
    this.showPassword.update(v => !v);
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}