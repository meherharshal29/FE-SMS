import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { NgxUiLoaderService, NgxUiLoaderModule } from 'ngx-ui-loader';

import { CartService } from '../../services/cart/cart';
import { OrderService } from '../../services/order/order';
import { LoaderComponent } from "../loader/loader";

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    DecimalPipe,
    NgxUiLoaderModule,

  ],
  templateUrl: './checkout.html',
  styleUrls: ['./checkout.scss']
})
export class CheckoutComponent implements OnInit, OnDestroy {
  private cartService = inject(CartService);
  private orderService = inject(OrderService);
  private router = inject(Router);
  private toast = inject(ToastrService);
  private loader = inject(NgxUiLoaderService);

  // Form Signals
  address = signal<string>('');
  city = signal<string>('');
  adharNo = signal<string>('');
  paymentMethod = signal<'upi' | 'card' | 'net_banking' | 'cod'>('cod');
  fulfillmentMethod = signal<'pickup' | 'delivery'>('pickup');

  // State Signals
  cartItems = signal<any[]>([]);
  cartSubtotal = signal<number>(0);

  // Computed Values
  deliveryCharge = computed(() => this.fulfillmentMethod() === 'delivery' ? 100 : 0);
  totalAmount = computed(() => this.cartSubtotal() + this.deliveryCharge());

  // Form Validation Signal
  isFormValid = computed(() => {
    const adhar = this.adharNo().trim();
    const cityVal = this.city().trim();
    const addr = this.address().trim();

    const isAdharValid = adhar.length === 12 && /^\d{12}$/.test(adhar);
    const isCityValid = cityVal.length >= 2;
    const isAddressValid = addr.length >= 10;

    return isAdharValid && isCityValid && isAddressValid;
  });

  ngOnInit() {
    this.detectFulfillmentPreference();
    this.loadCheckoutData();
    this.loadUserSuggestions();
  }

  private detectFulfillmentPreference() {
    const saved = localStorage.getItem('selectedFulfillment');
    if (saved === 'delivery' || saved === 'pickup') {
      this.fulfillmentMethod.set(saved as 'pickup' | 'delivery');
    }
  }

  private loadUserSuggestions() {
    this.orderService.getSuggestions().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.address.set(res.data.address || '');
          this.city.set(res.data.city || '');
          this.adharNo.set(res.data.adharNo || '');
        }
      },
      error: () => this.toast.info('No saved details found')
    });
  }

  private loadCheckoutData() {
    this.cartService.getUserCart().subscribe({
      next: (res) => {
        if (res.success) {
          this.cartItems.set(res.data || []);
          this.cartSubtotal.set(res.cartSubtotal || 0);

          if (this.cartItems().length === 0) {
            this.toast.info('Your cart is empty');
            this.router.navigate(['/rental-all-item']);
          }
        }
      },
      error: () => {
        this.toast.error('Failed to load cart');
        this.router.navigate(['/rental-all-item']);
      }
    });
  }

  changeFulfillmentMethod(method: 'pickup' | 'delivery') {
    this.fulfillmentMethod.set(method);
    localStorage.setItem('selectedFulfillment', method);
  }

  confirmAndPay() {
    // 1. Final Validation
    if (!this.isFormValid()) {
      if (this.adharNo().trim().length !== 12 || !/^\d{12}$/.test(this.adharNo().trim())) {
        this.toast.warning('Please enter a valid 12-digit Aadhaar number');
      } else if (!this.city().trim()) {
        this.toast.warning('City is required');
      } else if (!this.address().trim()) {
        this.toast.warning('Complete address is required');
      }
      return;
    }

    this.loader.start();

    // 🔥 FIXED PAYLOAD - Match your backend expectation
    const checkoutPayload = {
      address: this.address().trim(),
      city: this.city().trim(),
      adharNumber: this.adharNo().trim(),        // ← Most common field name
      aadharNo: this.adharNo().trim(),           // ← Sometimes backend uses this
      paymentMethod: this.paymentMethod(),
      fulfillmentMethod: this.fulfillmentMethod(),
      deliveryCharge: this.deliveryCharge(),
      totalAmount: this.totalAmount()
    };

    this.orderService.checkout(checkoutPayload).subscribe({
      next: (res) => {
        this.loader.stop();
        if (res.success) {
          const msg = this.paymentMethod() === 'cod'
            ? 'Order placed successfully! Pay at delivery.'
            : 'Payment successful! Your rental is confirmed.';

          this.toast.success(msg);
          localStorage.removeItem('selectedFulfillment');
          this.router.navigate(['/auth/order-history']);
        } else {
          this.toast.error(res.message || 'Checkout failed');
        }
      },
      error: (err) => {
        this.loader.stop();
        console.error('Checkout Error:', err);

        const errorMsg = err.error?.message
          || err.error?.error
          || 'Failed to process order. Please try again.';

        this.toast.error(errorMsg);
      }
    });
  }

  ngOnDestroy() {
    this.loader.stopAll();
  }
}