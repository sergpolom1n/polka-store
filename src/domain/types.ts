export const GENRES = [
  'Художественная литература',
  'Фантастика и фэнтези',
  'Научпоп',
  'Программирование',
  'Психология',
  'История',
] as const;

export type Genre = (typeof GENRES)[number];

export interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  price: number;
  oldPrice: number | null;
  genres: Genre[];
  rating: number;
  inStock: boolean;
  pages: number;
  year: number;
  cover: string;
}

export type SortOption =
  | 'title-asc'
  | 'price-asc'
  | 'price-desc'
  | 'rating-desc'
  | 'year-desc';

export interface CatalogFiltersState {
  query: string;
  genres: Genre[];
  minPrice: number | null;
  maxPrice: number | null;
  inStockOnly: boolean;
  sort: SortOption;
}

export interface PersistedCartItem {
  productId: string;
  quantity: number;
}

export interface CartLine {
  book: Book;
  quantity: number;
  lineTotal: number;
  lineOriginalTotal: number;
  lineDiscount: number;
}

export interface CartSummary {
  totalItems: number;
  subtotalWithoutDiscount: number;
  totalDiscount: number;
  totalPayable: number;
  hasOutOfStock: boolean;
}

export type DeliveryMethod = 'pickup' | 'delivery';

export interface PickupCustomer {
  name: string;
  email: string;
  phone: string;
  deliveryMethod: 'pickup';
  comment?: string;
}

export interface DeliveryCustomer {
  name: string;
  email: string;
  phone: string;
  deliveryMethod: 'delivery';
  city: string;
  address: string;
  comment?: string;
}

export type Customer = PickupCustomer | DeliveryCustomer;

export interface CheckoutFormInput {
  name: string;
  email: string;
  phone: string;
  deliveryMethod: DeliveryMethod;
  city: string;
  address: string;
  comment: string;
}

export type CheckoutFormErrors = Partial<Record<keyof CheckoutFormInput, string>>;

export interface OrderItemSnapshot {
  productId: string;
  title: string;
  author: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  createdAt: string;
  items: OrderItemSnapshot[];
  customer: Customer;
  totalItems: number;
  subtotalWithoutDiscount: number;
  totalDiscount: number;
  totalPayable: number;
}
