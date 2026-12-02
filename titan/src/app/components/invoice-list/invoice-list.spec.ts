import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { InvoiceService } from '../../services/invoice-service';
import { InvoiceList } from './invoice-list';

describe('InvoiceList', () => {
  it('shows a row for each invoice', async () => {
    await TestBed.configureTestingModule({
      imports: [InvoiceList],
      providers: [InvoiceService, provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    const fixture = TestBed.createComponent(InvoiceList);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    http.expectOne('http://localhost:3000/invoices').flush([
      { id: 'INV-1', bookingId: '1', destination: 'Mars Base', issueDate: '2027-01-10', amount: 1240, currency: 'USD' },
      { id: 'INV-2', bookingId: '4', destination: 'Pluto', issueDate: '2027-02-02', amount: 2500, currency: 'USD' },
    ]);
    fixture.detectChanges();

    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr');
    expect(rows.length).toBe(2);
  });
});