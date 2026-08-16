import { Component, inject, signal } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgxUiLoaderModule, NgxUiLoaderService } from 'ngx-ui-loader';
import { LoaderComponent } from '../../../components/loader/loader';
import { AuthService } from '../../services/auth';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from '../../../services/loader/loader';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    FormsModule,
    CommonModule,
    RouterModule,
    NgxUiLoaderModule,
    LoaderComponent
  ],
  templateUrl: './register.html',
  styleUrls: ['./register.scss']
})
export class RegisterComponent {
  // --- Form State Signals ---
  name = signal<string>('');
  email = signal<string>('');
  phone = signal<string>('');
  password = signal<string>('');

  // --- Services ---
  private auth = inject(AuthService);
  private toast = inject(ToastrService);
  private router = inject(Router);
  private ngxService = inject(NgxUiLoaderService); // Background spinner
  public loaderService = inject(LoaderService);     // Full-page success loader

  /**
   * Register User - Direct Success & Redirect to Profile
   */
  registerUser(): void {
    // Basic validation
    if (!this.name() || !this.email() || !this.phone() || !this.password()) {
      this.toast.error('Please complete all fields to continue');
      return;
    }

    if (this.password().length < 6) {
      this.toast.error('Password must be at least 6 characters');
      return;
    }

    this.ngxService.start();

    const payload = {
      name: this.name(),
      email: this.email(),
      phone: this.phone(),
      password: this.password()
    };

    this.auth.register(payload).subscribe({
      next: async (res) => {
        this.ngxService.stop();

        // Success Animation
        this.loaderService.start();
        await this.loaderService.animateTo100();
        this.loaderService.isSuccess.set(true);

        setTimeout(() => {
          this.loaderService.reset();
          this.toast.success('Your account has been created successfully!', 'Success');
          this.router.navigate(['/auth/profile']);
        }, 1500);
      },
      error: (err) => {
        this.ngxService.stop();
        this.toast.error(err.error?.message || 'Registration failed. Please try again.');
      }
    });
  }
}