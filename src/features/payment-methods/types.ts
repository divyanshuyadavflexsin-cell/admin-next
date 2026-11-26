export interface SavedCard {
  id: string;
  brand: string;
  funding: string;
  last4: string;
  exp_month: number;
  exp_year: number;
  name: string | null;
  default: boolean;
}
