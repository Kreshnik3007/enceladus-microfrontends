import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MOCK_BOOKINGS } from '../../mocks/bookings.mock';
import { BookingService } from '../../services/booking-service';
import { MyBookings } from './my-bookings';

describe('MyBookings', () => {
  let fixture: ComponentFixture<MyBookings>;
  let element: HTMLElement;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyBookings],
      providers: [BookingService, provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MyBookings);
    element = fixture.nativeElement;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  it('shows the loading text first', () => {
    expect(element.textContent).toContain('Loading your bookings');
    http.expectOne('http://localhost:3000/bookings').flush(MOCK_BOOKINGS);
  });

  it('shows a card for each booking', () => {
    http.expectOne('http://localhost:3000/bookings').flush(MOCK_BOOKINGS);
    fixture.detectChanges();

    expect(element.querySelectorAll('.booking-card').length).toBe(MOCK_BOOKINGS.length);
  });

  it('shows pay now only for pending bookings', () => {
    http.expectOne('http://localhost:3000/bookings').flush(MOCK_BOOKINGS);
    fixture.detectChanges();

    const pending = MOCK_BOOKINGS.filter((booking) => booking.status === 'pending').length;
    expect(element.querySelectorAll('.pay-link').length).toBe(pending);
  });
});