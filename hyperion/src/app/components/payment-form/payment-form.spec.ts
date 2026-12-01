import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { PaymentService } from '../../services/payment-service';
import { PaymentForm } from './payment-form';

describe('PaymentForm', () => {
  let fixture: ComponentFixture<PaymentForm>;
  let element: HTMLElement;
  let router: Router;
  let http: HttpTestingController;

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

  it('does not pay with an empty form', () => {
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    http.expectNone('http://localhost:3000/bookings/2');
    expect(element.querySelector('.toast')).toBeNull();
  });

  it('pays for the booking and goes back to bookings', () => {
    fixture.componentInstance.form.setValue({
      cardholder: 'Kreshnik Arifi',
      cardNumber: '4242424242424242',
      expiry: '12/28',
      cvc: '123',
    });

    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    http.expectOne('http://localhost:3000/bookings/2').flush({});
    fixture.detectChanges();

    expect(element.querySelector('.toast')?.textContent).toContain('Payment confirmed');

    vi.advanceTimersByTime(1500);
    expect(router.navigate).toHaveBeenCalledWith(['/bookings']);
  });
});