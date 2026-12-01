import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        loadChildren: () => import('./booking.routes').then((m) => m.BOOKING_ROUTES),
    },
];
