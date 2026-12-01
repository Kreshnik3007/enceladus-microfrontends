import { Routes } from '@angular/router'
import { MyBookings } from './components/my-bookings/my-bookings'
import { provideHttpClient } from '@angular/common/http';
import { BookingService } from './services/booking-service';

export const BOOKING_ROUTES: Routes = [
    { path: '', component: MyBookings, providers: [provideHttpClient(), BookingService] },
];