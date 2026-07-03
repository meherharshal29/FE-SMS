import { Component, OnInit, inject, signal, computed, OnDestroy } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { NgxUiLoaderModule, NgxUiLoaderService } from 'ngx-ui-loader';
import { ToastrService } from 'ngx-toastr';
import { CartService } from '../../services/cart/cart';
import { CameraService } from '../../services/camera/camera';
import { Footer } from "../../common/footer/footer";
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule, NgxUiLoaderModule, Footer],
  providers: [DecimalPipe],
  templateUrl: './cart.html',
  styleUrl: './cart.scss'
})
export class CartComponent implements OnInit, OnDestroy {
  public cartService = inject(CartService);
  private cameraService = inject(CameraService);
  private router = inject(Router);
  private loader = inject(NgxUiLoaderService);
  private toastr = inject(ToastrService);

  private cartSub?: Subscription;
  suggestedGears = signal<any[]>([]);
  fulfillmentMethod = signal<'pickup' | 'delivery'>('pickup');

  deliveryCharge = computed(() => this.fulfillmentMethod() === 'delivery' ? 100 : 0);
  finalTotalDue = computed(() => this.cartService.cartSubtotal() + this.deliveryCharge());

  ngOnInit() {
    this.loadCartData();
  }

  setFulfillmentMethod(method: 'pickup' | 'delivery') {
    this.fulfillmentMethod.set(method);
    localStorage.setItem('selectedFulfillment', method);
  }

  loadCartData() {
    this.cartSub = this.cartService.getUserCart().subscribe({
      next: (res) => {
        if (res.success) {
          this.processCartItemImages();
          this.loadSuggestions();
        }
      },
      error: () => this.toastr.error('Failed to load cart')
    });
  }

  private processCartItemImages() {
    const items = this.cartService.cartItems();
    items.forEach((item: any) => {
      if (item.Camera?.images) {
        item.Camera.images = item.Camera.images.map((img: any) => ({
          ...img,
          url: this.cameraService.getPrivateImageUrl(img.url)
        }));
      }
    });
  }

  loadSuggestions() {
    this.cameraService.getAllCameras().subscribe({
      next: (res) => {
        if (res.success) {
          const cartCameraIds = this.cartService.cartItems().map(i => i.cameraId);
          const filtered = res.data
            .filter((c: any) => !cartCameraIds.includes(c.id))
            .slice(0, 3)
            .map((camera: any) => {
              if (camera.images) {
                camera.images = camera.images.map((img: any) => ({
                  ...img,
                  url: this.cameraService.getPrivateImageUrl(img.url)
                }));
              }
              return camera;
            });
          this.suggestedGears.set(filtered);
        }
      },
      error: () => console.error('Could not load suggestions')
    });
  }

  changeQuantity(item: any, delta: number) {
    const newQty = item.quantity + delta;
    if (newQty >= 1) {
      this.loader.start();
      this.cartService.updateCartItem(item.id, newQty, item.rentalShifts || 1).subscribe({
        next: () => {
          this.processCartItemImages();
          this.loader.stop();
          this.toastr.success('Quantity updated');
        },
        error: () => this.loader.stop()
      });
    } else {
      this.removeItem(item.id, item.Camera?.name);
    }
  }

  removeItem(cartId: number, modelName?: string) {
    if (confirm(`Remove ${modelName || 'this gear'} from your project?`)) {
      this.loader.start();
      this.cartService.removeFromCart(cartId).subscribe({
        next: () => {
          this.loadSuggestions();
          this.loader.stop();
          this.toastr.warning('Gear removed');
        },
        error: () => this.loader.stop()
      });
    }
  }

  quickAdd(item: any) {
    this.loader.start();
    this.cartService.addToCart(item.id, 1, 1).subscribe({
      next: () => {
        this.processCartItemImages();
        this.loadSuggestions();
        this.loader.stop();
        this.toastr.success(`${item.name} added!`);
      },
      error: () => this.loader.stop()
    });
  }

  onProceedToPayment() {
    if (this.cartService.cartItems().length === 0) {
      this.toastr.error("Your cart is empty!");
      return;
    }

    // Save selections locally and proceed to final data entry form screen
    localStorage.setItem('selectedFulfillment', this.fulfillmentMethod());
    this.router.navigate(['/checkout']);
  }

  ngOnDestroy() {
    this.loader.stopAll();
    if (this.cartSub) {
      this.cartSub.unsubscribe();
    }
  }
}