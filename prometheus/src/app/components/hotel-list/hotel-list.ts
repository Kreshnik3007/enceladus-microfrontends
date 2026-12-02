import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { HotelService } from '../../services/hotel-service';

@Component({
  selector: 'app-hotel-list',
  imports: [CurrencyPipe],
  templateUrl: './hotel-list.html',
  styleUrl: './hotel-list.scss',
})
export class HotelList implements OnInit {
  private hotelService = inject(HotelService);
  hotels = this.hotelService.hotels;
  loading = this.hotelService.loading;
  error = this.hotelService.error;

  ngOnInit(): void {
    this.hotelService.load();
  }

  retry() {
    this.hotelService.load();
  }
}