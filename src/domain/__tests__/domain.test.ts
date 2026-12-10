import { describe, expect, it } from 'vitest';
import { formatPrice } from '../format';
import { calcDiscountPercent, filterAndSortBooks } from '../catalog';
import { buildCartLines, calcCartSummary } from '../cart';
import {
  buildCustomerSnapshot,
  createOrder,
  normalizeRussianPhone,
  validateCheckoutForm,
} from '../checkout';
import { Book, CatalogFiltersState, CheckoutFormInput } from '../types';

const SAMPLE_BOOKS: Book[] = [
  {
    id: 'b1',
    title: 'Алгоритмы',
    author: 'Иван Петров',
    description: 'Описание 1',
    price: 800,
    oldPrice: 1000,
    genres: ['Программирование'],
    rating: 4.9,
    inStock: true,
    pages: 300,
    year: 2024,
    cover: '#111111',
  },
  {
    id: 'b2',
    title: 'Ветер перемен',
    author: 'Анна Смирнова',
    description: 'Описание 2',
    price: 500,
    oldPrice: null,
    genres: ['Художественная литература', 'Фантастика и фэнтези'],
    rating: 4.5,
    inStock: false,
    pages: 220,
    year: 2021,
    cover: '#222222',
  },
  {
    id: 'b3',
    title: 'Галактика',
    author: 'Иван Петров',
    description: 'Описание 3',
    price: 1200,
    oldPrice: 1500,
    genres: ['Фантастика и фэнтези'],
    rating: 4.7,
    inStock: true,
    pages: 410,
    year: 2025,
    cover: '#333333',
  },
];

describe('Форматирование и скидки', () => {
  it('форматирует цену в рублях с разделителем тысяч', () => {
    expect(formatPrice(1290)).toBe('1 290 ₽');
    expect(formatPrice(450)).toBe('450 ₽');
    expect(formatPrice(12500)).toBe('12 500 ₽');
  });

  it('корректно считает процент скидки', () => {
    expect(calcDiscountPercent(800, 1000)).toBe(20);
    expect(calcDiscountPercent(500, null)).toBeNull();
    expect(calcDiscountPercent(1000, 1000)).toBeNull();
  });
});

describe('Фильтрация и сортировка каталога', () => {
  const baseFilters: CatalogFiltersState = {
    query: '',
    genres: [],
    minPrice: null,
    maxPrice: null,
    inStockOnly: false,
    sort: 'title-asc',
  };

  it('фильтрует по автору, жанрам, цене и наличию', () => {
    const result = filterAndSortBooks(SAMPLE_BOOKS, {
      ...baseFilters,
      query: 'петров',
      genres: ['Фантастика и фэнтези'],
      minPrice: 900,
      inStockOnly: true,
    });
    expect(result.map((b) => b.id)).toEqual(['b3']);
  });

  it('сортирует по цене по убыванию и по году', () => {
    const byPriceDesc = filterAndSortBooks(SAMPLE_BOOKS, {
      ...baseFilters,
      sort: 'price-desc',
    });
    expect(byPriceDesc.map((b) => b.id)).toEqual(['b3', 'b1', 'b2']);

    const byYearDesc = filterAndSortBooks(SAMPLE_BOOKS, {
      ...baseFilters,
      sort: 'year-desc',
    });
    expect(byYearDesc.map((b) => b.id)).toEqual(['b3', 'b1', 'b2']);
  });
});

describe('Корзина и пересчёт итогов', () => {
  it('пересчитывает итоги от актуальных цен каталога и фиксирует наличие', () => {
    const lines = buildCartLines(
      [
        { productId: 'b1', quantity: 2 },
        { productId: 'b2', quantity: 1 },
      ],
      SAMPLE_BOOKS,
    );

    const summary = calcCartSummary(lines);
    expect(summary.totalItems).toBe(3);
    expect(summary.subtotalWithoutDiscount).toBe(2500);
    expect(summary.totalDiscount).toBe(400);
    expect(summary.totalPayable).toBe(2100);
    expect(summary.hasOutOfStock).toBe(true);
  });
});

describe('Оформление заказа и валидация', () => {
  const validPickupForm: CheckoutFormInput = {
    name: 'Алексей Смирнов',
    email: 'alex@example.ru',
    phone: '+7 (999) 123-45-67',
    deliveryMethod: 'pickup',
    city: 'Москва',
    address: 'ул. Тверская, д. 1',
    comment: 'Позвонить за час',
  };

  it('нормализует российские номера телефонов', () => {
    expect(normalizeRussianPhone('8 (916) 555-35-35')).toBe('+79165553535');
    expect(normalizeRussianPhone('+7 916 555 35 35')).toBe('+79165553535');
    expect(normalizeRussianPhone('9165553535')).toBe('+79165553535');
    expect(normalizeRussianPhone('12345')).toBeNull();
  });

  it('не включает город и адрес в заказ при самовывозе и требует их при доставке', () => {
    const pickupCustomer = buildCustomerSnapshot(validPickupForm);
    expect(pickupCustomer).not.toBeNull();
    expect(pickupCustomer?.deliveryMethod).toBe('pickup');
    if (pickupCustomer && pickupCustomer.deliveryMethod === 'pickup') {
      expect('city' in pickupCustomer).toBe(false);
      expect('address' in pickupCustomer).toBe(false);
    }

    const invalidDeliveryErrors = validateCheckoutForm({
      ...validPickupForm,
      deliveryMethod: 'delivery',
      city: '',
      address: '',
    });
    expect(invalidDeliveryErrors.city).toBeDefined();
    expect(invalidDeliveryErrors.address).toBeDefined();
  });

  it('запрещает оформление заказа при наличии товара не в наличии и фиксирует снимок цен', () => {
    const outOfStockLines = buildCartLines([{ productId: 'b2', quantity: 1 }], SAMPLE_BOOKS);
    expect(createOrder(outOfStockLines, validPickupForm, new Set())).toBeNull();

    const validLines = buildCartLines([{ productId: 'b1', quantity: 2 }], SAMPLE_BOOKS);
    const order = createOrder(
      validLines,
      validPickupForm,
      new Set(),
      new Date('2026-12-14T12:00:00.000Z'),
    );
    expect(order).not.toBeNull();
    expect(order?.items[0]?.unitPrice).toBe(800);
    expect(order?.totalPayable).toBe(1600);
  });
});
