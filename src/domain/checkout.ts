import {
  CartLine,
  CheckoutFormErrors,
  CheckoutFormInput,
  Customer,
  Order,
  OrderItemSnapshot,
} from './types';
import { calcCartSummary } from './cart';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeRussianPhone(rawPhone: string): string | null {
  const trimmed = rawPhone.trim();
  if (!trimmed) {
    return null;
  }

  if (!/^[+]?[\d\s()-]+$/.test(trimmed)) {
    return null;
  }

  const digits = trimmed.replace(/\D/g, '');

  if (digits.length === 11 && (digits.startsWith('7') || digits.startsWith('8'))) {
    return `+7${digits.slice(1)}`;
  }

  if (digits.length === 10 && digits.startsWith('9')) {
    return `+7${digits}`;
  }

  return null;
}

export function validateCheckoutForm(input: CheckoutFormInput): CheckoutFormErrors {
  const errors: CheckoutFormErrors = {};

  const name = input.name.trim();
  if (name.length < 2 || name.length > 60) {
    errors.name = 'Введите имя длиной от 2 до 60 символов';
  }

  const email = input.email.trim();
  if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Введите корректный адрес электронной почты';
  }

  if (normalizeRussianPhone(input.phone) === null) {
    errors.phone = 'Введите корректный российский номер телефона (например, +7 999 123-45-67)';
  }

  if (input.deliveryMethod === 'delivery') {
    const city = input.city.trim();
    if (city.length < 2 || city.length > 60) {
      errors.city = 'Укажите город доставки (от 2 до 60 символов)';
    }

    const address = input.address.trim();
    if (address.length < 5 || address.length > 150) {
      errors.address = 'Укажите улицу, дом и квартиру (от 5 до 150 символов)';
    }
  }

  if (input.comment.trim().length > 300) {
    errors.comment = 'Комментарий не должен превышать 300 символов';
  }

  return errors;
}

export function buildCustomerSnapshot(input: CheckoutFormInput): Customer | null {
  const errors = validateCheckoutForm(input);
  if (Object.keys(errors).length > 0) {
    return null;
  }

  const normalizedPhone = normalizeRussianPhone(input.phone);
  if (normalizedPhone === null) {
    return null;
  }

  const comment = input.comment.trim();
  const base = {
    name: input.name.trim(),
    email: input.email.trim(),
    phone: normalizedPhone,
    ...(comment.length > 0 ? { comment } : {}),
  };

  if (input.deliveryMethod === 'pickup') {
    return {
      ...base,
      deliveryMethod: 'pickup',
    };
  }

  return {
    ...base,
    deliveryMethod: 'delivery',
    city: input.city.trim(),
    address: input.address.trim(),
  };
}

export function createOrder(
  lines: readonly CartLine[],
  input: CheckoutFormInput,
  existingOrderIds: ReadonlySet<string>,
  now: Date = new Date(),
): Order | null {
  if (lines.length === 0) {
    return null;
  }

  const summary = calcCartSummary(lines);
  if (summary.hasOutOfStock) {
    return null;
  }

  const customer = buildCustomerSnapshot(input);
  if (!customer) {
    return null;
  }

  let orderId = '';
  let attempt = 0;
  do {
    const timestampPart = now.getTime().toString(36).toUpperCase();
    const randomPart = Math.floor(1000 + Math.random() * 9000).toString();
    orderId =
      attempt === 0
        ? `${timestampPart}-${randomPart}`
        : `${timestampPart}-${randomPart}-${attempt}`;
    attempt += 1;
  } while (existingOrderIds.has(orderId));

  const items: OrderItemSnapshot[] = lines.map((line) => ({
    productId: line.book.id,
    title: line.book.title,
    author: line.book.author,
    unitPrice: line.book.price,
    quantity: line.quantity,
    lineTotal: line.lineTotal,
  }));

  return {
    id: orderId,
    createdAt: now.toISOString(),
    items,
    customer,
    totalItems: summary.totalItems,
    subtotalWithoutDiscount: summary.subtotalWithoutDiscount,
    totalDiscount: summary.totalDiscount,
    totalPayable: summary.totalPayable,
  };
}
