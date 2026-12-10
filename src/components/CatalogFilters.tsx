import { ChangeEvent } from 'react';
import { GENRES, CatalogFiltersState, Genre, SortOption } from '../domain/types';
import styles from './CatalogFilters.module.css';

interface CatalogFiltersProps {
  filters: CatalogFiltersState;
  onChange: (next: Partial<CatalogFiltersState>) => void;
  onReset: () => void;
}

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: 'title-asc', label: 'По названию (А–Я)' },
  { value: 'price-asc', label: 'Сначала дешевле' },
  { value: 'price-desc', label: 'Сначала дороже' },
  { value: 'rating-desc', label: 'По рейтингу' },
  { value: 'year-desc', label: 'Сначала новее' },
];

const SORT_BY_VALUE = new Map<string, SortOption>(
  SORT_OPTIONS.map((option) => [option.value, option.value]),
);

function parsePrice(raw: string): number | null {
  if (raw.trim() === '') {
    return null;
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

export function CatalogFilters({ filters, onChange, onReset }: CatalogFiltersProps) {
  const handleQueryChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange({ query: event.target.value });
  };

  const handleGenreToggle = (genre: Genre) => {
    const isActive = filters.genres.includes(genre);
    onChange({
      genres: isActive ? filters.genres.filter((item) => item !== genre) : [...filters.genres, genre],
    });
  };

  const handleMinPriceChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange({ minPrice: parsePrice(event.target.value) });
  };

  const handleMaxPriceChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange({ maxPrice: parsePrice(event.target.value) });
  };

  const handleStockChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange({ inStockOnly: event.target.checked });
  };

  const handleSortChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const sort = SORT_BY_VALUE.get(event.target.value);
    if (sort) {
      onChange({ sort });
    }
  };

  return (
    <section className={styles.panel} aria-label="Фильтры каталога">
      <div className={styles.field}>
        <label className={styles.label} htmlFor="catalog-search">
          Поиск по названию или автору
        </label>
        <input
          id="catalog-search"
          type="search"
          className={styles.search}
          value={filters.query}
          onChange={handleQueryChange}
          placeholder="Например, Достоевский"
        />
      </div>

      <fieldset className={styles.fieldset}>
        <legend className={styles.label}>Жанры</legend>
        <div className={styles.genreList}>
          {GENRES.map((genre) => (
            <label key={genre} className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={filters.genres.includes(genre)}
                onChange={() => handleGenreToggle(genre)}
              />
              <span>{genre}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className={styles.field}>
        <span className={styles.label}>Цена, ₽</span>
        <div className={styles.priceRow}>
          <label className={styles.priceLabel} htmlFor="price-min">
            От
            <input
              id="price-min"
              type="number"
              min={0}
              inputMode="numeric"
              className={styles.priceInput}
              value={filters.minPrice ?? ''}
              onChange={handleMinPriceChange}
            />
          </label>
          <label className={styles.priceLabel} htmlFor="price-max">
            До
            <input
              id="price-max"
              type="number"
              min={0}
              inputMode="numeric"
              className={styles.priceInput}
              value={filters.maxPrice ?? ''}
              onChange={handleMaxPriceChange}
            />
          </label>
        </div>
      </div>

      <label className={styles.checkboxLabel}>
        <input type="checkbox" checked={filters.inStockOnly} onChange={handleStockChange} />
        <span>Только в наличии</span>
      </label>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="catalog-sort">
          Сортировка
        </label>
        <select id="catalog-sort" className={styles.select} value={filters.sort} onChange={handleSortChange}>
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <button type="button" className={styles.reset} onClick={onReset}>
        Сбросить фильтры
      </button>
    </section>
  );
}
