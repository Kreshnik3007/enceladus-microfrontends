import { Injectable, signal } from '@angular/core';
import { Booking } from '../models/booking.model';
import { MOCK_BOOKINGS } from '../mocks/bookings.mock';
import { delay, finalize, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class BookingService {
  private _bookings = signal<Booking[]>([]);
  bookings = this._bookings.asReadonly();
  private _loading = signal<boolean>(false);
  loading = this._loading.asReadonly();
  private _error = signal<string | null>(null);
  error = this._error.asReadonly();


  load() {

    if (this._loading()) return;

    this._loading.set(true);
    this._error.set(null);
    //ideally here would be an http api call 
    of(MOCK_BOOKINGS).pipe(delay(600), finalize(() => this._loading.set(false)))
      .subscribe({
        next: bookings => this._bookings.set(bookings),
        // additionally for better monitoring app insights can be set up and catch errors. 
        error: () => this._error.set('Could not load bookings')
      });
  }
}
