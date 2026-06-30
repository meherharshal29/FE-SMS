import { Routes } from '@angular/router';
import { RentalDetailsComponent } from './components/rental-details/rental-details';
import { authGuard } from './guard/auth-guard';
import { RentalAllItemsComponent } from './components/rental-all-items/rental-all-items';
import { CartComponent } from './components/cart/cart';
import { WeddingPackage } from './components/wedding-package/wedding-package';
import { WeddingPackageDetails } from './components/wedding-package-details/wedding-package-details';
import { HomeComponent } from './components/home/home';
import { AboutComponent } from './components/about/about';
import { StudioGalleryComponent } from './components/studio-gallary/studio-gallary';
import { CheckoutComponent } from './components/checkout/checkout';
import { BookShootComponent } from './components/book-shoot/book-shoot';
import { LiveComponent } from './components/live/live';

export const routes: Routes = [
    // Public Routes
    {
        path: '',
        component: HomeComponent,
        title: 'SMS | Home'
    },
    {
        path: 'about',
        component: AboutComponent,
        title: 'SMS | About Us'
    },
    {
        path: 'live',
        component: LiveComponent,
        title: 'SMS | Live'

    },
    {
        path: 'rental-all-item',
        component: RentalAllItemsComponent,
        title: 'SMS | Rental Equipment'
    },
    {
        path: 'camera/:id',
        component: RentalDetailsComponent,
        title: 'SMS | Camera Details'
    },
    {
        path: 'packages',
        component: WeddingPackage,
        title: 'SMS | Wedding Packages'
    },
    {
        path: 'packages/:category',
        component: WeddingPackage,
        title: 'SMS | Package Category'
    },
    {
        path: 'package/:id',
        component: WeddingPackageDetails,
        title: 'SMS | Package Details'
    },
    {
        path: 'gallery',
        component: StudioGalleryComponent,
        title: 'SMS | Gallery'
    },

    // Protected Routes
    {
        path: 'cart',
        component: CartComponent,
        title: 'SMS | Shopping Cart',
        canActivate: [authGuard]
    },
    {
        path: 'rental-details/:id',
        component: RentalDetailsComponent,
        title: 'SMS | Rental Details',
        // canActivate: [authGuard]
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

    // Authentication Module
    {
        path: 'auth',
        title: 'SMS | Authentication',
        loadChildren: () =>
            import('./auth/auth-module').then(m => m.AuthModule)
    },

    // Admin Module
    {
        path: 'admin',
        title: 'SMS | Admin Dashboard',
        loadChildren: () =>
            import('./admin/admin-module').then(m => m.AdminModule)
    },

    // Wildcard Route
    {
        path: '**',
        redirectTo: ''
    }
];