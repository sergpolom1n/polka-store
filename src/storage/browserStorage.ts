import { Customer, Order, OrderItemSnapshot, PersistedCartItem } from '../domain/types';
import { STORAGE_KEYS } from './keys';

function isPersistedCartItem(value: unknown): value is PersistedCartItem {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const item = value as Record<string, unknown>;
  return (
    typeof item.productId === 'string' &&
    item.productId.length > 0 &&
    typeof item.quantity === 'number' &&
    Number.isInteger(item.quantity) &&
    item.quantity >= 1 &&
    item.quantity <= 10
  );
}

function isOrderItemSnapshot(value: unknown): value is OrderItemSnapshot {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const item = value as Record<string, unknown>;
  return (
    typeof item.productId === 'string' &&
    typeof item.title === 'string' &&
    typeof item.author === 'string' &&
    typeof item.unitPrice === 'number' &&
    typeof item.quantity === 'number' &&
    typeof item.lineTotal === 'number'
  );
}

function isCustomer(value: unknown): value is Customer {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const c = value as Record<string, unknown>;
  const hasBase =
    typeof c.name === 'string' &&
    typeof c.email === 'string' &&
    typeof c.phone === 'string' &&
    (c.comment === undefined || typeof c.comment === 'string');

  if (!hasBase) {
    return false;
  }

  if (c.deliveryMethod === 'pickup') {
    return true;
  }

  if (c.deliveryMethod === 'delivery') {
    return typeof c.city === 'string' && typeof c.address === 'string';
  }

  return false;
}

function isOrder(value: unknown): value is Order {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const o = value as Record<string, unknown>;
  return (
    typeof o.id === 'string' &&
    o.id.length > 0 &&
    typeof o.createdAt === 'string' &&
    Array.isArray(o.items) &&
    o.items.every(isOrderItemSnapshot) &&
    isCustomer(o.customer) &&
    typeof o.totalItems === 'number' &&
    typeof o.subtotalWithoutDiscount === 'number' &&
    typeof o.totalDiscount === 'number' &&
    typeof o.totalPayable === 'number'
  );
}

export function loadCart(): PersistedCartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.CART);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isPersistedCartItem);
  } catch {
    return [];
  }
}

export function saveCart(items: readonly PersistedCartItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(items));
  } catch {
    // Игнорируем ошибку переполнения или недоступности хранилища
  }
}

export function loadOrders(): Order[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.ORDERS);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isOrder);
  } catch {
    return [];
  }
}

export function saveOrders(orders: readonly Order[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  } catch {
    // Игнорируем ошибку переполнения или недоступности хранилища
  }
}
