import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { BookingSummary } from '../../models/booking-summary.model';
import { PaymentService } from '../../services/payment-service';

@Component({
  selector: 'app-payment-form',
  imports: [ReactiveFormsModule, CurrencyPipe, RouterLink],
  templateUrl: './payment-form.html',
  styleUrl: './payment-form.scss',
})
export class PaymentForm implements OnInit, OnDestroy {
  private paymentService = inject(PaymentService);
  private router = inject(Router);
  private redirectTimer?: ReturnType<typeof setTimeout>;

  bookingId = inject(ActivatedRoute).snapshot.paramMap.get('bookingId')!;

  booking = signal<BookingSummary | null>(null);
  loading = signal(true);
  loadError = signal(false);
  paying = signal(false);
  paid = signal(false);
  payError = signal(false);

  // in production these fields come from the payment provider, card data never touches our code
  form = inject(FormBuilder).nonNullable.group({
    cardholder: ['', Validators.required],
    cardNumber: ['', [Validators.required, Validators.pattern(/^\d{16}$/)]],
    expiry: ['', [Validators.required, Validators.pattern(/^\d{2}\/\d{2}$/)]],
    cvc: ['', [Validators.required, Validators.pattern(/^\d{3}$/)]],
  });

  ngOnInit(): void {
    this.paymentService
      .getBooking(this.bookingId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (booking) => this.booking.set(booking),
        error: () => this.loadError.set(true),
      });
  }

  ngOnDestroy(): void {
    clearTimeout(this.redirectTimer);
  }

  pay() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.paying.set(true);
    this.payError.set(false);

    this.paymentService
      .pay(this.bookingId)
      .pipe(finalize(() => this.paying.set(false)))
      .subscribe({
        next: () => {
          this.paid.set(true);
          this.redirectTimer = setTimeout(() => this.router.navigate(['/bookings']), 1500);
        },
        error: () => this.payError.set(true),
      });
  }
}