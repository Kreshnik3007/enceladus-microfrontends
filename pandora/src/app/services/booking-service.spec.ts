import { TestBed } from '@angular/core/testing';
import { BookingService } from './booking-service';
import { MOCK_BOOKINGS } from '../mocks/bookings.mock';

describe('BookingService', () => {
  let service: BookingService;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({});
    service = TestBed.inject(BookingService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('loads bookings and turns loading off', () => {
    service.load();
    expect(service.loading()).toBe(true);

    vi.advanceTimersByTime(600);

    expect(service.bookings()).toEqual(MOCK_BOOKINGS);
    expect(service.loading()).toBe(false);
    expect(service.error()).toBeNull();
  });

  it('ignores a second load while one is running', () => {
    service.load();
    service.load();
    vi.advanceTimersByTime(600);

    expect(service.bookings().length).toBe(MOCK_BOOKINGS.length);
  });
});