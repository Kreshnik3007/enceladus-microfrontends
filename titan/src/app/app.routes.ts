import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./invoice.routes').then((m) => m.INVOICE_ROUTES),
  },
];