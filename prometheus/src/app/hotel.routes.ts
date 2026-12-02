import { provideHttpClient } from '@angular/common/http';
import { Routes } from '@angular/router';
import { HotelList } from './components/hotel-list/hotel-list';
import { HotelService } from './services/hotel-service';

export const HOTEL_ROUTES: Routes = [
  {
    path: '',
    component: HotelList,
    providers: [provideHttpClient(), HotelService],
  },
];