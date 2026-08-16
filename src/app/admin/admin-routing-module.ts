import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// Standard Components
import { AdminLoginComponent } from './components/admin-login/admin-login';
import { SidebarComponent } from './components/sidebar/sidebar';
import { DashboardComponent } from './components/dashboard/dashboard';
import { UserManagementComponent } from './components/user-management/user-management';
import { AdminUserDetailsComponent } from './components/admin-user-details/admin-user-details';
import { AdminOrdersComponent } from './components/admin-order/admin-order';
import { AddCameraComponent } from './components/camera/add-camera/add-camera';
import { ViewCameraComponent } from './components/camera/view-camera/view-camera';
import { EditCameraComponent } from './components/camera/edit-camera/edit-camera';
import { AddPackageComponent } from './components/package/add-package/add-package';
import { ViewPackageComponent } from './components/package/view-package/view-package';
import { EditPackageComponent } from './components/package/edit-package/edit-package';
import { AdminBookingsComponent } from './components/shoot/admin-booking/admin-booking';
import { AdminCallsComponent } from './components/admin-calls/admin-calls';
import { AdminNewsletterComponent } from './components/admin-newsletter/admin-newsletter';
import { AdminGalleryComponent } from './components/admin-gallery/admin-gallery';
import { AdminLiveComponent } from './components/admin-live/admin-live';

// Live Streaming Operations Module Additions
import { ViewLivePackageBooking } from './components/live/view-live-package-booking/view-live-package-booking';
import { AddLivePackage } from './components/live/add-live-package/add-live-package';
// Note: If you have a specific EditLivePackage component later, import it here

// Guard
import { adminGuard } from '../guard/admin-auth-guard';
import { ViewLivePackageComponent } from './components/live/view-live-package/view-live-package';

const routes: Routes = [
  // ==================== ADMIN LOGIN ====================
  {
    path: 'login',
    component: AdminLoginComponent,
    title: 'Admin Login | Smart Media'
  },

  // ==================== ADMIN DASHBOARD SHELL (Protected) ====================
  {
    path: '',
    component: SidebarComponent,
    canActivate: [adminGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard'
      },
      {
        path: 'dashboard',
        component: DashboardComponent,
        title: 'Dashboard | Admin'
      },

      // --- User & Order Management ---
      {
        path: 'users',
        component: UserManagementComponent,
        title: 'User Management | Admin'
      },
      {
        path: 'user-details/:id',
        component: AdminUserDetailsComponent,
        title: 'User Details | Admin'
      },
      {
        path: 'orders',
        component: AdminOrdersComponent,
        title: 'Orders Management | Admin'
      },

      // --- Camera Inventory ---
      {
        path: 'add-camera',
        component: AddCameraComponent,
        title: 'Add New Camera'
      },
      {
        path: 'view-cameras',
        component: ViewCameraComponent,
        title: 'View Camera Inventory'
      },
      {
        path: 'edit-camera/:id',
        component: EditCameraComponent,
        title: 'Edit Camera'
      },

      // --- Service Packages ---
      {
        path: 'add-wedding-package',
        component: AddPackageComponent,
        title: 'Create New Package'
      },
      {
        path: 'view-wedding-package',
        component: ViewPackageComponent,
        title: 'Manage Packages'
      },
      {
        path: 'edit-package/:id',
        component: EditPackageComponent,
        title: 'Edit Package'
      },

      // --- NEW FEATURE: Stream & Live Management ---
      {
        path: 'live',
        component: AdminLiveComponent,
        title: 'Live Management Center | Admin'
      },
      {
        path: 'add-live-package',
        component: AddLivePackage,
        title: 'Publish New Live Package | Admin'
      },
      {
        path: 'view-live-package',
        component: ViewLivePackageComponent,
        title: 'View Live Package | Admin'
      },
      {
        path: 'live-bookings',
        component: ViewLivePackageBooking,
        title: 'Live Package Reservations | Admin'
      },
      {
        // Dynamic route parameter handler to allow updates from management workspace
        path: 'edit-package/:id',
        component: AddLivePackage, // Swaps dynamically to edit configuration frame inside component logic
        title: 'Modify Live Package | Admin'
      },

      // --- Communication & Shoot Operations ---
      {
        path: 'admin-booking',
        component: AdminBookingsComponent,
        title: 'Shoot Bookings | Admin'
      },
      {
        path: 'admin-calls',
        component: AdminCallsComponent,
        title: 'Request Call | Admin'
      },
      {
        path: 'admin-newsletter',
        component: AdminNewsletterComponent,
        title: 'Newsletter | Admin'
      },
      {
        path: 'admin-gallary',
        component: AdminGalleryComponent,
        title: 'Gallery Management | Admin'
      }
    ]
  },

  // ==================== CATCH ALL ====================
  {
    path: '**',
    redirectTo: 'login'
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AdminRoutingModule { }