import { provideHttpClient } from '@angular/common/http';
import { Routes } from '@angular/router';
import { PaymentForm } from './components/payment-form/payment-form';
import { PaymentService } from './services/payment-service';

export const PAYMENT_ROUTES: Routes = [
  {
    path: ':bookingId',
    component: PaymentForm,
    providers: [provideHttpClient(), PaymentService],
  },
];