import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { PaymentService } from '../../services/payment-service';
import { ActivatedRoute, Router } from '@angular/router';
@Component({
  selector: 'app-payment-form',
  imports: [ReactiveFormsModule],
  templateUrl: './payment-form.html',
  styleUrl: './payment-form.scss',
})
export class PaymentForm {
  private paymentService = inject(PaymentService);
  private router = inject(Router);
  bookingId = inject(ActivatedRoute).snapshot.paramMap.get('bookingId')!;
  paying = signal(false);
  paid = signal(false);

  // in production these fields would come from the payment provider here im mocking it for testing.
  form = inject(FormBuilder).nonNullable.group({
    cardholder: ['', Validators.required],
    cardNumber: ['', [Validators.required, Validators.pattern(/^\d{16}$/)]],
    expiry: ['', [Validators.required, Validators.pattern(/^\d{2}\/\d{2}$/)]],
    cvc: ['', [Validators.required, Validators.pattern(/^\d{3}$/)]],
  });

  pay() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.paying.set(true);
    this.paymentService
      .pay(this.bookingId)
      .pipe(finalize(() => this.paying.set(false)))
      .subscribe(() => {
        this.paid.set(true);
        setTimeout(() => this.router.navigate(['/bookings']), 1500);
      });
  }
}