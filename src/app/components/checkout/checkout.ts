import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { NgxUiLoaderService, NgxUiLoaderModule } from 'ngx-ui-loader';
import { CartService } from '../../services/cart/cart';
import { OrderService } from '../../services/order/order';
import { Footer } from "../../common/footer/footer";
import { LoaderComponent } from "../loader/loader";

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgxUiLoaderModule, Footer, LoaderComponent],
  templateUrl: './checkout.html',
  styleUrls: ['./checkout.scss']
})
export class CheckoutComponent implements OnInit, OnDestroy {
  private cartService = inject(CartService);
  private orderService = inject(OrderService);
  private router = inject(Router);
  private toast = inject(ToastrService);
  private loader = inject(NgxUiLoaderService);

  address = signal('');
  city = signal('');
  adharNo = signal('');
  paymentMethod = signal<'upi' | 'card' | 'net_banking' | 'cod'>('cod');

  cartItems = signal<any[]>([]);
  cartSubtotal = signal<number>(0);
  fulfillmentMethod = signal<'pickup' | 'delivery'>('pickup');

  deliveryCharge = computed(() => this.fulfillmentMethod() === 'delivery' ? 100 : 0);
  totalAmount = computed(() => this.cartSubtotal() + this.deliveryCharge());

  ngOnInit() {
    this.detectFulfillmentPreference();
    this.loadCheckoutData();
    this.loadUserSuggestions();
  }

  private detectFulfillmentPreference() {
    const savedMethod = localStorage.getItem('selectedFulfillment');
    if (savedMethod === 'delivery' || savedMethod === 'pickup') {
      this.fulfillmentMethod.set(savedMethod);
    }
  }

  loadUserSuggestions() {
    this.orderService.getSuggestions().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.address.set(res.data.address || '');
          this.city.set(res.data.city || '');
          this.adharNo.set(res.data.adharNo || '');
        }
      },
      error: (err) => console.error('Error fetching suggestions', err)
    });
  }

  loadCheckoutData() {
    this.cartService.getUserCart().subscribe({
      next: (res) => {
        if (res.success) {
          this.cartItems.set(res.data || []);
          this.cartSubtotal.set(this.cartService.cartSubtotal());

          if (!res.data || res.data.length === 0) {
            this.toast.info('Your cart is empty');
            this.router.navigate(['/rental-all-item']);
          }
        }
      },
      error: () => this.toast.error('Failed to load checkout details')
    });
  }

  changeFulfillmentMethod(method: 'pickup' | 'delivery') {
    this.fulfillmentMethod.set(method);
    localStorage.setItem('selectedFulfillment', method);
  }

  confirmAndPay() {
    const identificationValue = this.adharNo().trim();

    if (!identificationValue) {
      this.toast.warning('Aadhaar Card Number is required');
      return;
    }
    if (identificationValue.length !== 12 || !/^\d+$/.test(identificationValue)) {
      this.toast.warning('Please enter a valid 12-digit Aadhaar identification number');
      return;
    }
    if (!this.city().trim()) {
      this.toast.warning('City selection field is required');
      return;
    }
    if (!this.address().trim()) {
      this.toast.warning('Please provide a complete destination address profile');
      return;
    }

    this.loader.start();

    const checkoutPayload = {
      address: this.address().trim(),
      city: this.city().trim(),
      adharNumber: identificationValue,
      adharNo: identificationValue,
      paymentMethod: this.paymentMethod(),
      fulfillmentMethod: this.fulfillmentMethod(),
      deliveryCharge: this.deliveryCharge()
    };

    this.orderService.checkout(checkoutPayload).subscribe({
      next: (res) => {
        this.loader.stop();
        if (res.success) {
          const successMsg = this.paymentMethod() === 'cod'
            ? 'Order placed successfully! Cash on delivery assignment confirmed.'
            : 'Rental transaction completed successfully!';

          this.toast.success(successMsg);
          localStorage.removeItem('selectedFulfillment');
          this.cartService.clearCartSignal(); // Clear internal layout models
          this.router.navigate(['/order-history']);
        }
      },
      error: (err) => {
        this.loader.stop();
        this.toast.error(err.error?.message || 'Transaction processing failed.');
      }
    });
  }

  ngOnDestroy() {
    this.loader.stopAll();
  }
}