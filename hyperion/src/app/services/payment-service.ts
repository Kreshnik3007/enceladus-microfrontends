import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

// in a real setup this comes from the environment config
const API_URL = 'http://localhost:3000';

@Injectable()
export class PaymentService {
  private http = inject(HttpClient);

  // in real life the payment provider confirms the payment to our backend with a webhook,
  // the backend then confirms the booking. here we set it directly because the api is mocked
  pay(bookingId: string) {
    return this.http.patch(`${API_URL}/bookings/${bookingId}`, { status: 'confirmed' });
  }
}