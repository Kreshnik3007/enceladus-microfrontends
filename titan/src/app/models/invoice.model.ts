export interface Invoice {
  id: string;
  bookingId: string;
  destination: string;
  issueDate: string;
  amount: number;
  currency: string;
}