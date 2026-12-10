import type { LineItem, Product } from '../models/ui/product.model';

/** Extracts the amount from labels such as "$29.99" or "Item total: $39.98". */
export const parsePrice = (label: string): number => {
  const amount = Number(label.replace(/[^0-9.]/g, ''));
  if (label.trim() === '' || Number.isNaN(amount)) {
    throw new Error(`Cannot parse a price from "${label}"`);
  }
  return amount;
};

export const sumPrices = (products: Product[]): number =>
  products.reduce((total, product) => total + product.price, 0);

export const asLineItems = (products: Product[], quantity = 1): LineItem[] =>
  products.map((product) => ({ ...product, quantity }));
