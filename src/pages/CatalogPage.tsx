import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookCard } from '../components/BookCard';
import { CatalogFilters } from '../components/CatalogFilters';
import { EmptyState } from '../components/EmptyState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useStore } from '../context/StoreContext';
import { filterAndSortBooks } from '../domain/catalog';
import { GENRES, CatalogFiltersState, Genre, SortOption } from '../domain/types';
import styles from './CatalogPage.module.css';

const DEFAULT_SORT: SortOption = 'title-asc';

const GENRE_BY_VALUE = new Map<string, Genre>(GENRES.map((genre) => [genre, genre]));

const SORT_BY_VALUE = new Map<string, SortOption>([
  ['title-asc', 'title-asc'],
  ['price-asc', 'price-asc'],
  ['price-desc', 'price-desc'],
  ['rating-desc', 'rating-desc'],
  ['year-desc', 'year-desc'],
]);

function parseNumberParam(raw: string | null): number | null {
  if (raw === null || raw.trim() === '') {
    return null;
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function readFilters(searchParams: URLSearchParams): CatalogFiltersState {
  const genres: Genre[] = [];
  for (const raw of searchParams.getAll('genres')) {
    const genre = GENRE_BY_VALUE.get(raw);
    if (genre && !genres.includes(genre)) {
      genres.push(genre);
    }
  }

  const rawSort = searchParams.get('sort');
  const sort = (rawSort !== null ? SORT_BY_VALUE.get(rawSort) : undefined) ?? DEFAULT_SORT;

  return {
    query: searchParams.get('q') ?? '',
    genres,
    minPrice: parseNumberParam(searchParams.get('minPrice')),
    maxPrice: parseNumberParam(searchParams.get('maxPrice')),
    inStockOnly: searchParams.get('inStock') === '1',
    sort,
  };
}

function buildSearchParams(filters: CatalogFiltersState): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.query.trim().length > 0) {
    params.set('q', filters.query);
  }
  for (const genre of filters.genres) {
    params.append('genres', genre);
  }
  if (filters.minPrice !== null) {
    params.set('minPrice', String(filters.minPrice));
  }
  if (filters.maxPrice !== null) {
    params.set('maxPrice', String(filters.maxPrice));
  }
  if (filters.inStockOnly) {
    params.set('inStock', '1');
  }
  if (filters.sort !== DEFAULT_SORT) {
    params.set('sort', filters.sort);
  }
  return params;
}

export function CatalogPage() {
  useDocumentTitle('Каталог — Полка');
  const { books } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(() => readFilters(searchParams), [searchParams]);
  const filteredBooks = useMemo(() => filterAndSortBooks(books, filters), [books, filters]);

  const handleFiltersChange = (next: Partial<CatalogFiltersState>) => {
    const current = readFilters(new URLSearchParams(window.location.search));
    const merged: CatalogFiltersState = { ...current, ...next };
    const isSearchUpdate = typeof next.query === 'string';
    setSearchParams(buildSearchParams(merged), { replace: isSearchUpdate });
  };

  const handleReset = () => {
    setSearchParams(new URLSearchParams());
  };

  return (
    <>
      <div className={styles.heading}>
        <h1 className={styles.title}>Каталог книг</h1>
        <span className={styles.count}>
          Найдено: {filteredBooks.length} из {books.length}
        </span>
      </div>

      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <CatalogFilters filters={filters} onChange={handleFiltersChange} onReset={handleReset} />
        </aside>

        <div className={styles.results}>
          {filteredBooks.length === 0 ? (
            <EmptyState
              title="Ничего не найдено"
              description="По заданным фильтрам книги не найдены. Попробуйте изменить условия поиска."
              actionLabel="Сбросить фильтры"
              onAction={handleReset}
            />
          ) : (
            <div className={styles.grid}>
              {filteredBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
