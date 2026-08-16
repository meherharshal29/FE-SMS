import { Component, HostListener, inject, PLATFORM_ID, signal, effect, computed } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MaterialModule } from '../../shared/material/material-module';
import { MatDialog } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';

// Loader
import { NgxUiLoaderService, NgxUiLoaderModule } from 'ngx-ui-loader';  // or ngx-spinner if that's what you're using

// Services
import { AuthService } from '../../auth/services/auth';
import { CartService } from '../../services/cart/cart';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, MaterialModule, NgxUiLoaderModule],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.scss']
})
export class NavbarComponent {
  // --- Services ---
  public cartService = inject(CartService);
  public auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastrService);
  private platformId = inject(PLATFORM_ID);
  private dialog = inject(MatDialog);

  // Loader Service
  private loader = inject(NgxUiLoaderService);

  // --- Signals ---
  isDrawerOpen = signal(false);
  isScrolled = signal(false);
  showDropdown = signal(false);

  // Auth Signals
  isLoggedIn = this.auth.isLoggedIn;
  userName = computed(() => this.auth.currentUser()?.name);

  // Timer for Auth Prompt
  private promoTimer: any;
  private readonly MODAL_SHOWN_KEY = 'auth_prompt_shown';

  constructor() {
    // Body Scroll Lock
    effect(() => {
      if (isPlatformBrowser(this.platformId)) {
        document.body.style.overflow = this.isDrawerOpen() ? 'hidden' : 'auto';
      }
    });

    // Load Cart when logged in
    effect(() => {
      if (this.isLoggedIn() && isPlatformBrowser(this.platformId)) {
        this.cartService.getUserCart().subscribe();
      }
    });
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      if (this.isLoggedIn()) {
        this.cartService.getUserCart().subscribe();
      }

      const hasSeenModal = localStorage.getItem(this.MODAL_SHOWN_KEY);
      if (!this.isLoggedIn() && !hasSeenModal) {
        this.promoTimer = setTimeout(() => {
          this.showAuthPromptIfNotLoggedIn();
        }, 10000);
      }
    }
  }

  private showAuthPromptIfNotLoggedIn(): void {
    const isAuthPage = this.router.url.includes('/auth');
    if (!this.isLoggedIn() && !isAuthPage) {
      this.toast.info('Please login to continue', 'Welcome');
      // this.dialog.open(YourModalComponent, { ... });
    }
  }

  toggleDrawer() {
    this.isDrawerOpen.update(v => !v);
  }

  toggleDropdown() {
    this.showDropdown.update(v => !v);
  }

  async logout() {
    this.loader.start(); // Start loader

    try {
      await this.auth.logout(); // Assuming logout returns a Promise or is async
      this.cartService.clearCartSignal();
      localStorage.removeItem(this.MODAL_SHOWN_KEY);

      this.isDrawerOpen.set(false);
      this.showDropdown.set(false);

      this.toast.success('Logged out successfully', 'Auth');

      // Loader redirect
      setTimeout(() => {
        this.loader.stop();
        this.router.navigate(['/auth/login']);
      }, 800); // Small delay for smooth UX

    } catch (error) {
      this.loader.stop();
      this.toast.error('Logout failed. Please try again.', 'Error');
      console.error('Logout error:', error);
    }
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    if (isPlatformBrowser(this.platformId)) {
      this.isScrolled.set(window.scrollY > 20);
    }
  }

  @HostListener('window:resize', [])
  onResize() {
    if (window.innerWidth > 991 && this.isDrawerOpen()) {
      this.isDrawerOpen.set(false);
      document.body.style.overflow = 'auto';
    }
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-dropdown-container')) {
      this.showDropdown.set(false);
    }
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.platformId)) {
      document.body.style.overflow = 'auto';
      if (this.promoTimer) clearTimeout(this.promoTimer);
    }
  }

  // Mega Menu Data
  navData = [
    { label: 'Rentals', link: '/rental-all-item', isMega: true },
    { label: 'Packages', link: '/packages', isMega: true },
    { label: 'Studio', link: '/studio', isMega: false }
  ];
}