// only the fields hyperion needs, pandora owns the full booking model
export interface BookingSummary {
  id: string;
  destination: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  price: number;
  currency: string;
}