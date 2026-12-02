import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Invoice } from '../models/invoice.model';
import { InvoiceService } from './invoice-service';

const INVOICES: Invoice[] = [
  { id: 'INV-1', bookingId: '1', destination: 'Mars Base', issueDate: '2027-01-10', amount: 1240, currency: 'USD' },
];

describe('InvoiceService', () => {
  let service: InvoiceService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [InvoiceService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(InvoiceService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('loads invoices', () => {
    service.load();
    http.expectOne('http://localhost:3000/invoices').flush(INVOICES);

    expect(service.invoices()).toEqual(INVOICES);
    expect(service.loading()).toBe(false);
  });

  it('shows an error when the request fails', () => {
    service.load();
    http
      .expectOne('http://localhost:3000/invoices')
      .flush(null, { status: 500, statusText: 'Server Error' });

    expect(service.error()).toBe('Could not load invoices');
  });
});