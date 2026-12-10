import { Book, CatalogFiltersState, SortOption } from './types';

export function calcDiscountPercent(price: number, oldPrice: number | null): number | null {
  if (oldPrice === null || oldPrice <= price || oldPrice <= 0) {
    return null;
  }
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function getPriceBounds(books: readonly Book[]): { min: number; max: number } {
  if (books.length === 0) {
    return { min: 0, max: 0 };
  }
  let min = Infinity;
  let max = -Infinity;
  for (const book of books) {
    if (book.price < min) min = book.price;
    if (book.price > max) max = book.price;
  }
  return { min, max };
}

function compareBooks(a: Book, b: Book, sort: SortOption): number {
  switch (sort) {
    case 'title-asc':
      return a.title.localeCompare(b.title, 'ru');
    case 'price-asc':
      return a.price - b.price || a.title.localeCompare(b.title, 'ru');
    case 'price-desc':
      return b.price - a.price || a.title.localeCompare(b.title, 'ru');
    case 'rating-desc':
      return b.rating - a.rating || a.title.localeCompare(b.title, 'ru');
    case 'year-desc':
      return b.year - a.year || a.title.localeCompare(b.title, 'ru');
  }
}

export function filterAndSortBooks(
  books: readonly Book[],
  filters: CatalogFiltersState,
): Book[] {
  const normalizedQuery = filters.query.trim().toLowerCase();

  const filtered = books.filter((book) => {
    if (filters.inStockOnly && !book.inStock) {
      return false;
    }

    if (filters.genres.length > 0) {
      const hasMatchingGenre = book.genres.some((g) => filters.genres.includes(g));
      if (!hasMatchingGenre) {
        return false;
      }
    }

    if (filters.minPrice !== null && book.price < filters.minPrice) {
      return false;
    }

    if (filters.maxPrice !== null && book.price > filters.maxPrice) {
      return false;
    }

    if (normalizedQuery.length > 0) {
      const inTitle = book.title.toLowerCase().includes(normalizedQuery);
      const inAuthor = book.author.toLowerCase().includes(normalizedQuery);
      if (!inTitle && !inAuthor) {
        return false;
      }
    }

    return true;
  });

  return [...filtered].sort((a, b) => compareBooks(a, b, filters.sort));
}
