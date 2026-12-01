import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PaymentService } from './payment-service';

describe('PaymentService', () => {
  it('confirms the booking through the api', () => {
    TestBed.configureTestingModule({
      providers: [PaymentService, provideHttpClient(), provideHttpClientTesting()],
    });
    const service = TestBed.inject(PaymentService);
    const http = TestBed.inject(HttpTestingController);

    service.pay('2').subscribe();

    const request = http.expectOne('http://localhost:3000/bookings/2');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ status: 'confirmed' });
    request.flush({});
  });
});