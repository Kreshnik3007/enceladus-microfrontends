import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { BookingSummary } from '../../models/booking-summary.model';
import { PaymentService } from '../../services/payment-service';
import { PaymentForm } from './payment-form';

const PENDING_BOOKING: BookingSummary = {
  id: '2',
  destination: 'Titan',
  status: 'pending',
  price: 2200,
  currency: 'USD',
};

const VALID_CARD = {
  cardholder: 'Kreshnik Arifi',
  cardNumber: '4242424242424242',
  expiry: '12/28',
  cvc: '123',
};

describe('PaymentForm', () => {
  let fixture: ComponentFixture<PaymentForm>;
  let element: HTMLElement;
  let router: Router;
  let http: HttpTestingController;

  function loadBooking(booking: BookingSummary) {
    http.expectOne('http://localhost:3000/bookings/2').flush(booking);
    fixture.detectChanges();
  }

  function submit() {
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
  }

  beforeEach(async () => {
    vi.useFakeTimers();

    await TestBed.configureTestingModule({
      imports: [PaymentForm],
      providers: [
        PaymentService,
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ bookingId: '2' }) } } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PaymentForm);
    element = fixture.nativeElement;
    router = TestBed.inject(Router);
    http = TestBed.inject(HttpTestingController);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  it('shows the destination and amount from the backend', () => {
    loadBooking(PENDING_BOOKING);

    expect(element.textContent).toContain('Payment for Titan');
    expect(element.textContent).toContain('$2,200.00');
  });

  it('does not show the form for a booking that is not pending', () => {
    loadBooking({ ...PENDING_BOOKING, status: 'confirmed' });

    expect(element.querySelector('form')).toBeNull();
    expect(element.textContent).toContain("can't be paid");
  });

  it('does not pay with an empty form', () => {
    loadBooking(PENDING_BOOKING);
    submit();

    http.expectNone((request) => request.method === 'PATCH');
  });

  it('pays for the booking and goes back to bookings', () => {
    loadBooking(PENDING_BOOKING);
    fixture.componentInstance.form.setValue(VALID_CARD);
    submit();

    http.expectOne({ method: 'PATCH', url: 'http://localhost:3000/bookings/2' }).flush({});
    fixture.detectChanges();
    expect(element.querySelector('.toast')?.textContent).toContain('Payment confirmed');

    vi.advanceTimersByTime(1500);
    expect(router.navigate).toHaveBeenCalledWith(['/bookings']);
  });

  it('shows an error when the payment fails', () => {
    loadBooking(PENDING_BOOKING);
    fixture.componentInstance.form.setValue(VALID_CARD);
    submit();

    http
      .expectOne({ method: 'PATCH', url: 'http://localhost:3000/bookings/2' })
      .flush(null, { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    expect(element.textContent).toContain('Payment failed');
    expect(element.querySelector('.toast')).toBeNull();
  });
});