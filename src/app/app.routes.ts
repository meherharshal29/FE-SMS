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

// Protected Components
import { CartComponent } from './components/cart/cart';
import { CheckoutComponent } from './components/checkout/checkout';
import { BookShootComponent } from './components/book-shoot/book-shoot';

// 404 Page

// Guards
import { authGuard } from './guard/auth-guard';
import { PageNotFound } from './components/page-not-found/page-not-found';

export const routes: Routes = [
    // ==================== PUBLIC ROUTES ====================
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
        path: 'studio',
        component: StudioGalleryComponent,
        title: 'SMS | Studio Gallery'
    },

    // ==================== PROTECTED ROUTES ====================
    {
        path: 'cart',
        component: CartComponent,
        title: 'SMS | Shopping Cart',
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

    // ==================== AUTHENTICATION ====================
    {
        path: 'auth',
        title: 'SMS | Authentication',
        loadChildren: () =>
            import('./auth/auth-module').then(m => m.AuthModule)
    },

    // ==================== 404 - PAGE NOT FOUND ====================
    {
        path: '**',
        component: PageNotFound,
        title: 'SMS | Page Not Found'
    }
];