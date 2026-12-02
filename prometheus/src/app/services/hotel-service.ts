import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { Hotel } from '../models/hotel.model';

// in a real setup this comes from the environment config
const API_URL = 'http://localhost:3000';

@Injectable()
export class HotelService {
  private http = inject(HttpClient);

  private _hotels = signal<Hotel[]>([]);
  hotels = this._hotels.asReadonly();
  private _loading = signal(false);
  loading = this._loading.asReadonly();
  private _error = signal<string | null>(null);
  error = this._error.asReadonly();

  load() {
    if (this._loading()) return;

    this._loading.set(true);
    this._error.set(null);

    this.http
      .get<Hotel[]>(`${API_URL}/hotels`)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (hotels) => this._hotels.set(hotels),
        error: () => this._error.set('Could not load hotels'),
      });
  }
}