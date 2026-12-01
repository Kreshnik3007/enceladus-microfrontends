import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MOCK_BOOKINGS } from '../mocks/bookings.mock';
import { BookingService } from './booking-service';

describe('BookingService', () => {
  let service: BookingService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [BookingService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(BookingService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('loads bookings and turns loading off', () => {
    service.load();
    expect(service.loading()).toBe(true);

    http.expectOne('http://localhost:3000/bookings').flush(MOCK_BOOKINGS);

    expect(service.bookings()).toEqual(MOCK_BOOKINGS);
    expect(service.loading()).toBe(false);
    expect(service.error()).toBeNull();
  });

  it('shows an error when the request fails', () => {
    service.load();

    http
      .expectOne('http://localhost:3000/bookings')
      .flush(null, { status: 500, statusText: 'Server Error' });

    expect(service.error()).toBe('Could not load bookings');
    expect(service.loading()).toBe(false);
  });

  it('ignores a second load while one is running', () => {
    service.load();
    service.load();

    http.expectOne('http://localhost:3000/bookings').flush(MOCK_BOOKINGS);
  });
});