export interface ICreditCard {
  id: string;
  user_id?: string;
  card_name: string;
  /** Full card number (digits only). Used to derive last_four for display. */
  card_number?: string;
  last_four: string;
  credit_limit: number;
  closing_day: number;
  due_day: number;
  color_theme: string;
  is_active: boolean;
}
