import { Booking } from '../models/booking.model';

export const MOCK_BOOKINGS: Booking[] = [
    {
        id: '1',
        startDate: '2027-03-12',
        endDate: '2027-03-26',
        destination: 'Mars Base',
        travelers: 2,
        status: 'confirmed',
        price: 1240,
        currency: "USD"
    },
    {
        id: '2',
        startDate: '2027-05-03',
        endDate: '2027-05-10',
        destination: 'Titan',
        travelers: 1,
        status: 'pending',
        price: 2200,
        currency: "USD"
    },
    {
        id: '3',
        startDate: '2027-08-20',
        endDate: '2027-09-04',
        destination: 'Venus',
        travelers: 4,
        status: 'cancelled',
        price: 5400,
        currency: "USD"
    },
    {
        id: '4',
        startDate: '2027-11-15',
        endDate: '2027-12-01',
        destination: 'Pluto',
        travelers: 3,
        status: 'confirmed',
        price: 2500,
        currency: "USD"
    },
];