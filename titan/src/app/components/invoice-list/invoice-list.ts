import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { InvoiceService } from '../../services/invoice-service';

@Component({
  selector: 'app-invoice-list',
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './invoice-list.html',
  styleUrl: './invoice-list.scss',
})
export class InvoiceList implements OnInit {
  private invoiceService = inject(InvoiceService);
  invoices = this.invoiceService.invoices;
  loading = this.invoiceService.loading;
  error = this.invoiceService.error;

  ngOnInit(): void {
    this.invoiceService.load();
  }

  retry() {
    this.invoiceService.load();
  }
}