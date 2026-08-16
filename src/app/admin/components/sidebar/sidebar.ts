import { Component, OnInit, HostListener, inject, PLATFORM_ID } from '@angular/core';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { filter } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { AdminService } from '../../services/admin/admin';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.scss']
})
export class SidebarComponent implements OnInit {
  private adminService = inject(AdminService);
  private router = inject(Router);
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);

  adminEmail: string | null = '';
  sidebarOpen: boolean = true;
  isMobile: boolean = false;
  private adminUrl = environment.apiUrl;

  // Unified state management for all dropdowns including wedding packages
  menuStates: { [key: string]: boolean } = {
    camera: false,
    courses: false,
    shoots: false,
    packages: false,
    wedding: false
  };

  ngOnInit(): void {
    this.checkScreenSize();

    if (isPlatformBrowser(this.platformId)) {
      this.adminEmail = localStorage.getItem('adminEmail');
      this.loadMenuStates();
    }

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      if (this.isMobile) {
        this.sidebarOpen = false;
      }
    });
  }

  @HostListener('window:resize')
  onResize(): void {
    this.checkScreenSize();
  }

  checkScreenSize(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const wasMobile = this.isMobile;
    this.isMobile = window.innerWidth < 992;

    if (wasMobile !== this.isMobile) {
      this.sidebarOpen = !this.isMobile;

      if (this.isMobile) {
        Object.keys(this.menuStates).forEach(key => {
          this.menuStates[key] = false;
        });
        this.saveMenuStates();
      }
    }
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;

    if (!this.isMobile && !this.sidebarOpen) {
      Object.keys(this.menuStates).forEach(key => {
        this.menuStates[key] = false;
      });
      this.saveMenuStates();
    }
  }

  toggleSubMenu(menu: string, event: Event): void {
    event.preventDefault();
    event.stopPropagation();

    if (!this.isMobile && !this.sidebarOpen) {
      this.sidebarOpen = true;
      setTimeout(() => {
        this.menuStates[menu] = true;
        this.saveMenuStates();
      }, 350);
    } else {
      this.menuStates[menu] = !this.menuStates[menu];
      this.saveMenuStates();
    }
  }

  private saveMenuStates(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    try {
      localStorage.setItem('sidebarMenuStates', JSON.stringify(this.menuStates));
    } catch (error) {
      console.error('Error saving menu states:', error);
    }
  }

  private loadMenuStates(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    try {
      const savedStates = localStorage.getItem('sidebarMenuStates');
      if (savedStates) {
        const parsed = JSON.parse(savedStates);
        this.menuStates = { ...this.menuStates, ...parsed };
      }
    } catch (error) {
      console.error('Error loading menu states:', error);
    }
  }

  logout(): void {
    const confirmLogout = confirm('Are you sure you want to logout?');
    if (!confirmLogout) return;

    this.adminService.logout();

    this.adminEmail = null;
    this.menuStates = {
      camera: false,
      courses: false,
      shoots: false,
      packages: false,
      wedding: false
    };
  }

  getAdminInitials(): string {
    if (!this.adminEmail) return 'A';

    try {
      const emailPart = this.adminEmail.split('@')[0];
      const parts = emailPart.split('.');

      if (parts.length > 1 && parts[0].length > 0 && parts[1].length > 0) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
      }

      if (emailPart.length >= 2) {
        return emailPart.substring(0, 2).toUpperCase();
      } else if (emailPart.length === 1) {
        return emailPart[0].toUpperCase() + 'A';
      }

      return 'A';
    } catch (error) {
      return 'A';
    }
  }

  isMenuActive(menu: string): boolean {
    return this.menuStates[menu] || false;
  }

  closeAllSubmenus(): void {
    Object.keys(this.menuStates).forEach(key => {
      this.menuStates[key] = false;
    });
    this.saveMenuStates();
  }
}