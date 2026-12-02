import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./hotel.routes').then((m) => m.HOTEL_ROUTES),
  },
];