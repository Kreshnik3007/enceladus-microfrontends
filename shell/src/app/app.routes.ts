import { loadRemoteModule } from '@angular-architects/native-federation';
import { Routes } from '@angular/router';
import { NotFound } from './pages/not-found/not-found';
import { Home } from './pages/home/home';

export const routes: Routes = [
  { path: '', component: Home },
  {
    path: 'bookings',
    loadChildren: () =>
      loadRemoteModule('pandora', './routes').then((m) => m.BOOKING_ROUTES),
  },
  {
    path: 'payments',
    loadChildren: () =>
      loadRemoteModule('hyperion', './routes').then((m) => m.PAYMENT_ROUTES),
  },
  {
    path: 'invoices',
    loadChildren: () =>
      loadRemoteModule('titan', './routes').then((m) => m.INVOICE_ROUTES),
  },
  {
    path: 'hotels',
    loadChildren: () =>
      loadRemoteModule('prometheus', './routes').then((m) => m.HOTEL_ROUTES),
  },
  { path: '**', component: NotFound },
];