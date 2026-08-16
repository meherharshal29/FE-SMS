import { Component, signal } from '@angular/core';
import { AuthRoutingModule } from "../../auth/auth-routing-module";

interface ProductCollection {
  title: string;
  image: string;
  link: string;
  comingSoon?: boolean;
}

@Component({
  selector: 'app-product',
  imports: [AuthRoutingModule],
  templateUrl: './product.html',
  styleUrl: './product.scss',
})
export class Product {
  collections = signal<ProductCollection[]>([
    {
      title: 'Camera Rentals',
      link: '/rental-all-item',
      image: 'https://images.unsplash.com/photo-1590486803833-1c5dc8ddd4c8?q=80&w=687&auto=format&fit=crop'
    },
    {
      title: 'Wedding Packages',
      link: '/packages/wedding',
      image: 'https://images.unsplash.com/photo-1743684821666-05b9c5046937?q=80&w=1171&auto=format&fit=crop'
    },
    {
      title: 'Photography Academy',
      link: '/courses',
      image: 'assets/images/laksh1.jpeg',
      comingSoon: true
    },
    {
      title: 'Studio Lighting',
      link: '/rentals/lighting',
      image: 'https://images.unsplash.com/photo-1598006839649-5588feb1bae0?q=80&w=1925&auto=format&fit=crop',
      comingSoon: true
    }
  ]);
}