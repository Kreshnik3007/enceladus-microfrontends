import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { Invoice } from '../models/invoice.model';

// in a real setup this comes from the environment config
const API_URL = 'http://localhost:3000';

@Injectable()
export class InvoiceService {
  private http = inject(HttpClient);

  private _invoices = signal<Invoice[]>([]);
  invoices = this._invoices.asReadonly();
  private _loading = signal(false);
  loading = this._loading.asReadonly();
  private _error = signal<string | null>(null);
  error = this._error.asReadonly();

  load() {
    if (this._loading()) return;

    this._loading.set(true);
    this._error.set(null);

    this.http
      .get<Invoice[]>(`${API_URL}/invoices`)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (invoices) => this._invoices.set(invoices),
        error: () => this._error.set('Could not load invoices'),
      });
  }
}