import { createContext, ReactNode, useContext, useMemo, useState } from 'react';
import {
  Book,
  CartLine,
  CartSummary,
  CheckoutFormInput,
  Order,
  PersistedCartItem,
} from '../domain/types';
import { buildCartLines, calcCartSummary, clampQuantity } from '../domain/cart';
import { createOrder } from '../domain/checkout';
import { getCatalogBooks } from '../storage/catalogStorage';
import { loadCart, loadOrders, saveCart, saveOrders } from '../storage/browserStorage';

interface StoreContextValue {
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

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [persistedCart, setPersistedCart] = useState<PersistedCartItem[]>(() => loadCart());
  const [orders, setOrders] = useState<Order[]>(() => loadOrders());

  const books = useMemo(() => getCatalogBooks(), []);
  const cartLines = useMemo(() => buildCartLines(persistedCart, books), [persistedCart, books]);
  const cartSummary = useMemo(() => calcCartSummary(cartLines), [cartLines]);

  const persistCart = (nextCart: PersistedCartItem[]) => {
    setPersistedCart(nextCart);
    saveCart(nextCart);
  };

  const addToCart = (productId: string, quantity = 1) => {
    const book = books.find((item) => item.id === productId);
    if (!book || !book.inStock) {
      return;
    }
    const current = persistedCart.find((item) => item.productId === productId)?.quantity ?? 0;
    const nextQuantity = clampQuantity(current + quantity);
    const nextCart = persistedCart.some((item) => item.productId === productId)
      ? persistedCart.map((item) =>
          item.productId === productId ? { ...item, quantity: nextQuantity } : item,
        )
      : [...persistedCart, { productId, quantity: nextQuantity }];
    persistCart(nextCart);
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    const nextQuantity = clampQuantity(quantity);
    const nextCart = persistedCart.map((item) =>
      item.productId === productId ? { ...item, quantity: nextQuantity } : item,
    );
    persistCart(nextCart);
  };

  const removeFromCart = (productId: string) => {
    persistCart(persistedCart.filter((item) => item.productId !== productId));
  };

  const submitOrder = (input: CheckoutFormInput): Order | null => {
    const order = createOrder(cartLines, input, new Set(orders.map((item) => item.id)));
    if (!order) {
      return null;
    }
    setOrders([order, ...orders]);
    saveOrders([order, ...orders]);
    persistCart([]);
    return order;
  };

  const getOrderById = (id: string): Order | undefined =>
    orders.find((order) => order.id === id);

  const value: StoreContextValue = {
    books,
    cartLines,
    cartSummary,
    orders,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    submitOrder,
    getOrderById,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore должен использоваться внутри StoreProvider');
  }
  return context;
}
