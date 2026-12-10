export interface Product {
  name: string;
  price: number;
}

/** A product as listed in the cart or the checkout overview. */
export interface LineItem extends Product {
  quantity: number;
}

export interface PriceSummary {
  itemTotal: number;
  tax: number;
  total: number;
}
