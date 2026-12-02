import { provideHttpClient } from '@angular/common/http';
import { Routes } from '@angular/router';
import { InvoiceList } from './components/invoice-list/invoice-list';
import { InvoiceService } from './services/invoice-service';

export const INVOICE_ROUTES: Routes = [
  {
    path: '',
    component: InvoiceList,
    providers: [provideHttpClient(), InvoiceService],
  },
];