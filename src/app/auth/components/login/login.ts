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

  // ─── Form State (Signals) ─────────────────────────────────────────────────────
  email = signal<string>('');
  password = signal<string>('');
  otp = signal<string>('');
  loginMode = signal<'password' | 'otp'>('password');
  showOtpInput = signal<boolean>(false);
  showPassword = signal<boolean>(false);

  // ─── Services ─────────────────────────────────────────────────────────────────
  public loaderService = inject(LoaderService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toastr = inject(ToastrService);
  private ngxService = inject(NgxUiLoaderService);

  // ─── Password Login ──────────────────────────────────────────────────────────
  loginWithPassword(): void {
    const email = this.email().trim();
    const password = this.password();

    if (!email || !password) {
      this.toastr.warning('Please enter your email and password');
      return;
    }

    this.ngxService.start();

    this.authService.login({ email, password }).subscribe({
      next: (res) => {
        this.ngxService.stop();
        if (res?.success) {
          this.handleLoginSuccess();
        } else {
          this.toastr.error(res?.message || 'Login failed. Please try again.');
        }
      },
      error: (err) => {
        this.ngxService.stop();
        const msg = err?.error?.message || 'Invalid email or password.';
        this.toastr.error(msg);
      }
    });
  }

  // ─── OTP: Step 1 — Request OTP ───────────────────────────────────────────────
  requestOtp(): void {
    const email = this.email().trim();

    if (!email) {
      this.toastr.warning('Please enter your email address');
      return;
    }

    if (!this.isValidEmail(email)) {
      this.toastr.warning('Please enter a valid email address');
      return;
    }

    this.ngxService.start();

    this.authService.sendOtp(email).subscribe({
      next: (res) => {
        this.ngxService.stop();
        if (res?.success) {
          this.showOtpInput.set(true);
          this.toastr.success(`Verification code sent to ${email}`);
        } else {
          this.toastr.error(res?.message || 'Failed to send OTP');
        }
      },
      error: (err) => {
        this.ngxService.stop();
        this.toastr.error(err?.error?.message || 'Failed to send OTP. Try again.');
      }
    });
  }

  // ─── OTP: Step 2 — Verify OTP ────────────────────────────────────────────────
  verifyOtp(): void {
    const otp = this.otp().trim();

    if (otp.length !== 6 || !/^\d{6}$/.test(otp)) {
      this.toastr.warning('Please enter a valid 6-digit code');
      return;
    }

    this.ngxService.start();

    this.authService.verifyOtp(this.email().trim(), otp).subscribe({
      next: (res) => {
        this.ngxService.stop();
        if (res?.success) {
          this.handleLoginSuccess();
        } else {
          this.toastr.error(res?.message || 'OTP verification failed');
        }
      },
      error: (err) => {
        this.ngxService.stop();
        this.toastr.error(err?.error?.message || 'Invalid or expired code.');
      }
    });
  }

  // ─── Mode Toggle ─────────────────────────────────────────────────────────────
  toggleMode(mode: 'password' | 'otp'): void {
    this.loginMode.set(mode);
    this.showOtpInput.set(false);
    this.password.set('');
    this.otp.set('');
    this.ngxService.stop(); // Safety stop if switching mid-request
  }

  togglePasswordVisibility(): void {
    this.showPassword.update(v => !v);
  }

  // ─── Private: Unified Success Handler ────────────────────────────────────────
  private async handleLoginSuccess(): Promise<void> {
    const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';

    // Show success animation via custom loader
    this.loaderService.start();
    await this.loaderService.animateTo100();
    this.loaderService.isSuccess.set(true);

    setTimeout(() => {
      this.loaderService.reset();
      this.toastr.success('Welcome back!', 'Success');

      // Sync fresh profile then navigate
      this.authService.syncProfile().subscribe({
        next: () => this.router.navigateByUrl(returnUrl),
        error: () => this.router.navigateByUrl(returnUrl) // Navigate even if sync fails
      });
    }, 1200);
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────────
  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}