export type MetricKey =
  | "total_sales"
  | "total_orders"
  | "total_customers"
  | "total_units_sold"
  | "average_order_value"
  | "cancelled_orders"
  | "cancelled_amount"
  | "cancelled_units";

export type Figures = Record<MetricKey, number>;
export interface ComparisonPoint extends Figures {
  /** `2026-03-05` for a day, `2026-03` for a month. */
  date: string;
}
export interface ComparisonPeriod {
  index: number;
  from: string;
  to: string;
  points: ComparisonPoint[];
  totals: Figures;
}
/** `POST vendor/sales-comparison`: one entry for each period, with a point for every day or month. */
export interface ComparisonResult {
  granularity: "day" | "month";
  metrics: { value: MetricKey; label: string }[];
  periods: ComparisonPeriod[];
}

export interface ComparisonRequest {
  granularity: "day" | "month";
  periods: { from: string; to: string; filters: Record<string, unknown> }[];
}

/** What the filter lists hold. */
export interface Vendor {
  id: number;
  name: string;
  email: string;
}
export interface CustomerChoice {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
}
export interface ProductChoice {
  id: number;
  gtin: string;
  product_name: string;
}
export interface CategoryChoice {
  id: number;
  category_name: string;
}
export interface DistrictChoice {
  id: number;
  name: string;
}
export interface Demographics {
  age_groups: string[];
  genders: string[];
}
