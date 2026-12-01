export interface Booking {
    id: string;
    startDate: string;
    endDate: string;
    destination: string;
    travelers: number;
    status: BookingStatus;
    price: number;
    currency: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';