import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { HotelService } from '../../services/hotel-service';
import { HotelList } from './hotel-list';

describe('HotelList', () => {
  it('shows a card for each hotel', async () => {
    await TestBed.configureTestingModule({
      imports: [HotelList],
      providers: [HotelService, provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    const fixture = TestBed.createComponent(HotelList);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    http.expectOne('http://localhost:3000/hotels').flush([
      { id: '1', name: 'Red Dune Lodge', destination: 'Mars Base', rating: 4.5, pricePerNight: 320, currency: 'USD' },
      { id: '2', name: 'Ring View Suites', destination: 'Titan', rating: 4.8, pricePerNight: 540, currency: 'USD' },
    ]);
    fixture.detectChanges();

    const cards = (fixture.nativeElement as HTMLElement).querySelectorAll('.hotel-card');
    expect(cards.length).toBe(2);
  });
});