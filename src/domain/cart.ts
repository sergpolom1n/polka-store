import { Book, CartLine, CartSummary, PersistedCartItem } from './types';

export const MIN_ITEM_QUANTITY = 1;
export const MAX_ITEM_QUANTITY = 10;

export function clampQuantity(value: number): number {
  if (!Number.isFinite(value)) {
    return MIN_ITEM_QUANTITY;
  }
  return Math.min(MAX_ITEM_QUANTITY, Math.max(MIN_ITEM_QUANTITY, Math.round(value)));
}

export function buildCartLines(
  persistedItems: readonly PersistedCartItem[],
  catalog: readonly Book[],
): CartLine[] {
  const catalogMap = new Map<string, Book>();
  for (const book of catalog) {
    catalogMap.set(book.id, book);
  }

  const lines: CartLine[] = [];
  for (const item of persistedItems) {
    const book = catalogMap.get(item.productId);
    if (!book) {
      continue;
    }
    const quantity = clampQuantity(item.quantity);
    const originalUnitPrice =
      book.oldPrice !== null && book.oldPrice > book.price ? book.oldPrice : book.price;

    const lineTotal = book.price * quantity;
    const lineOriginalTotal = originalUnitPrice * quantity;
    const lineDiscount = lineOriginalTotal - lineTotal;

    lines.push({
      book,
      quantity,
      lineTotal,
      lineOriginalTotal,
      lineDiscount,
    });
  }

  return lines;
}

export function calcCartSummary(lines: readonly CartLine[]): CartSummary {
  let totalItems = 0;
  let subtotalWithoutDiscount = 0;
  let totalDiscount = 0;
  let totalPayable = 0;
  let hasOutOfStock = false;

  for (const line of lines) {
    totalItems += line.quantity;
    subtotalWithoutDiscount += line.lineOriginalTotal;
    totalDiscount += line.lineDiscount;
    totalPayable += line.lineTotal;
    if (!line.book.inStock) {
      hasOutOfStock = true;
    }
  }

  return {
    totalItems,
    subtotalWithoutDiscount,
    totalDiscount,
    totalPayable,
    hasOutOfStock,
  };
}
