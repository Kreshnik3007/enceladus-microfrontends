import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MyBookings } from './my-bookings';
import { MOCK_BOOKINGS } from '../../mocks/bookings.mock';

describe('MyBookings', () => {
  let fixture: ComponentFixture<MyBookings>;
  let element: HTMLElement;

  beforeEach(async () => {
    vi.useFakeTimers();

    await TestBed.configureTestingModule({
      imports: [MyBookings],
    }).compileComponents();

    fixture = TestBed.createComponent(MyBookings);
    element = fixture.nativeElement;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the loading text first', () => {
    fixture.detectChanges();

    expect(element.textContent).toContain('Loading your bookings');
  });

  it('shows a card for each booking after loading', () => {
    fixture.detectChanges();
    vi.advanceTimersByTime(600);
    fixture.detectChanges();

    const cards = element.querySelectorAll('.booking-card');
    expect(cards.length).toBe(MOCK_BOOKINGS.length);
  });
});