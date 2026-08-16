import { Component, OnInit, inject, PLATFORM_ID, OnDestroy, signal, computed } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Package, PackageService } from '../../services/package/package';
import { RequestCallModalComponent } from '../request-call-model/request-call-model';
import { FloatingActionsComponent } from "../floating-actions/floating-actions";
import { Footer } from "../../common/footer/footer";

@Component({
  selector: 'app-wedding-package',
  standalone: true,
  imports: [CommonModule, RouterModule, MatDialogModule, FloatingActionsComponent],
  templateUrl: './wedding-package.html',
  styleUrl: './wedding-package.scss',
})
export class WeddingPackage implements OnInit, OnDestroy {
  packages = signal<Package[]>([]);
  isLoading = signal<boolean>(true);
  activeCategory = signal<string>('All');
  searchTerm = signal<string>('');

  // Controls item truncation engine states
  isExpanded = signal<boolean>(false);
  readonly initialLimit = 6;

  // Search + category combined result set
  filteredPackages = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const pkgs = this.packages();

    if (!term) return pkgs;

    return pkgs.filter(pkg =>
      pkg.title?.toLowerCase().includes(term) ||
      pkg.description?.toLowerCase().includes(term) ||
      pkg.category?.toLowerCase().includes(term)
    );
  });

  // Computed slice selection mapping rules dynamically calculated for view rendering
  visiblePackages = computed(() => {
    const pkgs = this.filteredPackages();
    if (this.isExpanded()) {
      return pkgs;
    }
    return pkgs.slice(0, this.initialLimit);
  });

  private searchDebounceId: any;
  private modalTimeoutId: any;
  private platformId = inject(PLATFORM_ID);
  private dialog = inject(MatDialog);
  private packageService = inject(PackageService);

  categories = [
    'All', 'Wedding', 'Pre-Wedding', 'Engagement', 'Maternity',
    'Newborn', 'Kids & Baby', 'Birthday', 'Anniversary',
    'House Warming', 'Corporate Event', 'Conference',
    'Product Photography', 'Food & Beverage', 'Architecture',
    'Real Estate', 'Fashion/Model Shoot', 'Portfolio',
    'Short Film', 'Music Video', 'AD Film', 'Documentary', 'Other'
  ];

  ngOnInit(): void {
    this.fetchPackages('All');
    if (isPlatformBrowser(this.platformId)) {
      // this.triggerCallbackModal();
    }
  }

  // triggerCallbackModal(): void {
  //   this.modalTimeoutId = setTimeout(() => {
  //     if (this.dialog.openDialogs.length === 0) {
  //       this.dialog.open(RequestCallModalComponent, {
  //         width: '450px',
  //         maxWidth: '95vw',
  //         disableClose: false,
  //         panelClass: 'custom-modal-box',
  //         autoFocus: false,
  //         backdropClass: 'custom-backdrop'
  //       });
  //     }
  //   }, 5000);
  // }

  filterPackages(category: string): void {
    this.activeCategory.set(category);
    this.isExpanded.set(false);
    this.fetchPackages(category);
  }

  onSearchChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;

    clearTimeout(this.searchDebounceId);
    this.searchDebounceId = setTimeout(() => {
      this.searchTerm.set(value);
      this.isExpanded.set(false);
    }, 250);
  }

  clearSearch(): void {
    this.searchTerm.set('');
    this.isExpanded.set(false);
  }

  resetFilters(): void {
    this.searchTerm.set('');
    this.filterPackages('All');
  }

  toggleExpand(): void {
    this.isExpanded.update(val => !val);
  }

  fetchPackages(category: string): void {
    this.isLoading.set(true);

    this.packageService.getActivePackages(category).subscribe({
      next: (res: any) => {
        const data = Array.isArray(res) ? res : (res.data || []);
        this.packages.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error fetching packages:', err);
        this.packages.set([]);
        this.isLoading.set(false);
      }
    });
  }

  ngOnDestroy(): void {
    clearTimeout(this.modalTimeoutId);
    clearTimeout(this.searchDebounceId);
  }
}