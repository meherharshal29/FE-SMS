import { Routes } from '@angular/router';

// Public Components
import { HomeComponent } from './components/home/home';
import { AboutComponent } from './components/about/about';
import { LiveComponent } from './components/live/live';
import { RentalAllItemsComponent } from './components/rental-all-items/rental-all-items';
import { RentalDetailsComponent } from './components/rental-details/rental-details';
import { WeddingPackage } from './components/wedding-package/wedding-package';
import { WeddingPackageDetails } from './components/wedding-package-details/wedding-package-details';
import { StudioGalleryComponent } from './components/studio-gallary/studio-gallary';
import { PageNotFound } from './components/page-not-found/page-not-found';

// Live Booking Components
import { LivePackagesListComponent } from './components/live-packages-list/live-packages-list';
import { LiveBookingFormComponent } from './components/live-booking-form/live-booking-form';
import { MyLiveBookingsComponent } from './components/my-live-bookings/my-live-bookings';

// Protected Components
import { CartComponent } from './components/cart/cart';
import { CheckoutComponent } from './components/checkout/checkout';
import { BookShootComponent } from './components/book-shoot/book-shoot';

// Guards
import { authGuard } from './guard/auth-guard';

export const routes: Routes = [
    // ==================== PUBLIC ROUTES ====================
    { path: '', component: HomeComponent, title: 'SMS | Home' },
    { path: 'about', component: AboutComponent, title: 'SMS | About Us' },
    { path: 'live', component: LiveComponent, title: 'SMS | Live' },
    { path: 'rental-all-item', component: RentalAllItemsComponent, title: 'SMS | All Rentals' },
    { path: 'studio', component: StudioGalleryComponent, title: 'SMS | Studio Gallery' },

    // ==================== LIVE PACKAGES ====================
    {
        path: 'live-packages',
        component: LivePackagesListComponent,
        title: 'SMS | Live Packages'
    },
    {
        path: 'live-packages/:id',
        component: LiveBookingFormComponent,
        title: 'SMS | Book Live Package'
    },

    // ==================== OTHER PROTECTED ROUTES ====================
    {
        path: 'camera/:id',
        component: RentalDetailsComponent,
        title: 'SMS | Camera Details',
        canActivate: [authGuard]
    },
    {
        path: 'packages',
        component: WeddingPackage,
        title: 'SMS | Wedding Packages'
    },
    {
        path: 'packages/:category',
        component: WeddingPackage,
        title: 'SMS | Wedding Packages'
    },
    {
        path: 'package/:id',
        component: WeddingPackageDetails,
        title: 'SMS | Package Details',
        canActivate: [authGuard]
    },

    // ==================== PROTECTED ROUTES ====================
    {
        path: 'cart',
        component: CartComponent,
        title: 'SMS | Cart',
        canActivate: [authGuard]
    },
    {
        path: 'checkout',
        component: CheckoutComponent,
        title: 'SMS | Checkout',
        canActivate: [authGuard]
    },
    {
        path: 'book-shoot/:id',
        component: BookShootComponent,
        title: 'SMS | Book Shoot',
        canActivate: [authGuard]
    },
    {
        path: 'my-live-bookings',
        component: MyLiveBookingsComponent,
        title: 'SMS | My Live Bookings',
        canActivate: [authGuard]
    },

    // ==================== AUTH & ADMIN ====================
    {
        path: 'auth',
        title: 'SMS | Authentication',
        loadChildren: () => import('./auth/auth-module').then(m => m.AuthModule)
    },
    {
        path: 'admin',
        loadChildren: () => import('./admin/admin-module').then(m => m.AdminModule)
    },

    // ==================== 404 ====================
    {
        path: '**',
        component: PageNotFound,
        title: 'SMS | Page Not Found'
    }
];