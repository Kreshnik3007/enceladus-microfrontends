import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./payment.routes').then((m) => m.PAYMENT_ROUTES),
  },
];