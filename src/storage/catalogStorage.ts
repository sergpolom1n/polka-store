import rawBooks from '../data/books.json';
import { Book, GENRES, Genre } from '../domain/types';

const VALID_GENRES = new Set<string>(GENRES);

function isGenreArray(value: unknown): value is Genre[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((item) => typeof item === 'string' && VALID_GENRES.has(item))
  );
}

function isBook(value: unknown): value is Book {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;

  return (
    typeof record.id === 'string' &&
    record.id.length > 0 &&
    typeof record.title === 'string' &&
    typeof record.author === 'string' &&
    typeof record.description === 'string' &&
    typeof record.price === 'number' &&
    Number.isFinite(record.price) &&
    (record.oldPrice === null ||
      (typeof record.oldPrice === 'number' && Number.isFinite(record.oldPrice))) &&
    isGenreArray(record.genres) &&
    typeof record.rating === 'number' &&
    record.rating >= 0 &&
    record.rating <= 5 &&
    typeof record.inStock === 'boolean' &&
    typeof record.pages === 'number' &&
    record.pages > 0 &&
    typeof record.year === 'number' &&
    typeof record.cover === 'string'
  );
}

function parseCatalog(data: unknown): Book[] {
  if (!Array.isArray(data)) {
    return [];
  }
  return data.filter(isBook);
}

const CATALOG_CACHE: readonly Book[] = parseCatalog(rawBooks);

export function getCatalogBooks(): readonly Book[] {
  return CATALOG_CACHE;
}

export function getBookById(id: string): Book | undefined {
  return CATALOG_CACHE.find((book) => book.id === id);
}
