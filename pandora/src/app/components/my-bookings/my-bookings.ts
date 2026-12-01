import { Component, inject, OnInit } from '@angular/core';
import { BookingService } from '../../services/booking-service';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-my-bookings',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './my-bookings.html',
  styleUrl: './my-bookings.scss',
})
export class MyBookings implements OnInit {
  private bookingsService = inject(BookingService);
  bookings = this.bookingsService.bookings;
  loading = this.bookingsService.loading;
  error = this.bookingsService.error;


  ngOnInit(): void {
    this.bookingsService.load();
  }

  retry() {
    this.bookingsService.load();
  }
}
