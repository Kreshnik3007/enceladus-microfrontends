import { inject, Injectable, signal } from '@angular/core';
import { Booking } from '../models/booking.model';
import { MOCK_BOOKINGS } from '../mocks/bookings.mock';
import { delay, finalize, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';


// in a real setup this comes from the environment config
const API_URL = 'http://localhost:3000';
@Injectable()
export class BookingService {
  private http = inject(HttpClient)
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

    this.http
      .get<Booking[]>(`${API_URL}/bookings`)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (bookings: Booking[]) => this._bookings.set(bookings),
        // additionally for better monitoring app insights can be set up and catch errors.
        error: () => this._error.set('Could not load bookings'),
      });
  }
}
