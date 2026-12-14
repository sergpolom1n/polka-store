import { createContext } from 'react';
import { Book, CartLine, CartSummary, CheckoutFormInput, Order } from '../domain/types';

export interface StoreContextValue {
  books: readonly Book[];
  cartLines: CartLine[];
  cartSummary: CartSummary;
  orders: Order[];
  addToCart: (productId: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  submitOrder: (input: CheckoutFormInput) => Order | null;
  getOrderById: (id: string) => Order | undefined;
}

export const StoreContext = createContext<StoreContextValue | null>(null);
