import { loadRemoteModule } from '@angular-architects/native-federation';
import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { NotFound } from './pages/not-found/not-found';
import { RemoteUnavailable } from './pages/remote-unavailable/remote-unavailable';

// if a remote is down only its section shows this, the rest of the app keeps working
const remoteUnavailable: Routes = [{ path: '**', component: RemoteUnavailable }];

export const routes: Routes = [
  { path: '', component: Home },
  {
    path: 'bookings',
    loadChildren: () =>
      loadRemoteModule('pandora', './routes')
        .then((m) => m.BOOKING_ROUTES)
        .catch(() => remoteUnavailable),
  },
  {
    path: 'payments',
    loadChildren: () =>
      loadRemoteModule('hyperion', './routes')
        .then((m) => m.PAYMENT_ROUTES)
        .catch(() => remoteUnavailable),
  },
  {
    path: 'invoices',
    loadChildren: () =>
      loadRemoteModule('titan', './routes')
        .then((m) => m.INVOICE_ROUTES)
        .catch(() => remoteUnavailable),
  },
  {
    path: 'hotels',
    loadChildren: () =>
      loadRemoteModule('prometheus', './routes')
        .then((m) => m.HOTEL_ROUTES)
        .catch(() => remoteUnavailable),
  },
  { path: '**', component: NotFound },
];