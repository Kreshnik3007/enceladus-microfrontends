import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Hotel } from '../models/hotel.model';
import { HotelService } from './hotel-service';

const HOTELS: Hotel[] = [
  { id: '1', name: 'Red Dune Lodge', destination: 'Mars Base', rating: 4.5, pricePerNight: 320, currency: 'USD' },
];

describe('HotelService', () => {
  let service: HotelService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [HotelService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(HotelService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('loads hotels', () => {
    service.load();
    http.expectOne('http://localhost:3000/hotels').flush(HOTELS);

    expect(service.hotels()).toEqual(HOTELS);
    expect(service.loading()).toBe(false);
  });

  it('shows an error when the request fails', () => {
    service.load();
    http
      .expectOne('http://localhost:3000/hotels')
      .flush(null, { status: 500, statusText: 'Server Error' });

    expect(service.error()).toBe('Could not load hotels');
  });
});