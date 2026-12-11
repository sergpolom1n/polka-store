import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useStore } from '../context/StoreContext';
import { calcDiscountPercent } from '../domain/catalog';
import { formatPrice } from '../domain/format';
import { MAX_ITEM_QUANTITY, MIN_ITEM_QUANTITY } from '../domain/cart';
import styles from './ProductPage.module.css';

const QUANTITY_OPTIONS = Array.from(
  { length: MAX_ITEM_QUANTITY - MIN_ITEM_QUANTITY + 1 },
  (_, index) => MIN_ITEM_QUANTITY + index,
);

export function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const { books, addToCart } = useStore();
  const [quantity, setQuantity] = useState(MIN_ITEM_QUANTITY);
  const [added, setAdded] = useState(false);

  const book = books.find((item) => item.id === id);

  useDocumentTitle(book ? `${book.title} — Полка` : 'Товар не найден — Полка');

  if (!book) {
    return (
      <EmptyState
        title="Товар не найден"
        description="Возможно, книга была удалена из каталога или ссылка устарела."
        actionLabel="Перейти в каталог"
        to="/"
      />
    );
  }

  const discount = calcDiscountPercent(book.price, book.oldPrice);

  const handleAdd = () => {
    addToCart(book.id, quantity);
    setAdded(true);
  };

  return (
    <article className={styles.product}>
      <div
        className={styles.cover}
        style={{ backgroundColor: book.cover }}
        role="img"
        aria-label={`Обложка книги «${book.title}»`}
      >
        <span className={styles.coverAuthor}>{book.author}</span>
        <span className={styles.coverTitle}>{book.title}</span>
      </div>

      <div className={styles.info}>
        <nav className={styles.breadcrumbs} aria-label="Хлебные крошки">
          <Link to="/" className={styles.breadcrumbLink}>
            Каталог
          </Link>
          <span aria-hidden="true"> / </span>
          <span>{book.title}</span>
        </nav>

        <h1 className={styles.title}>{book.title}</h1>
        <p className={styles.author}>{book.author}</p>
        <p className={styles.genres}>{book.genres.join(' · ')}</p>
        <p className={styles.rating} aria-label={`Рейтинг ${book.rating} из 5`}>
          ★ {book.rating}
        </p>

        <div className={styles.priceRow}>
          <span className={styles.price}>{formatPrice(book.price)}</span>
          {book.oldPrice !== null && (
            <span className={styles.oldPrice}>{formatPrice(book.oldPrice)}</span>
          )}
          {discount !== null && <span className={styles.discount}>−{discount}%</span>}
        </div>

        <dl className={styles.meta}>
          <div className={styles.metaItem}>
            <dt>Год издания</dt>
            <dd>{book.year}</dd>
          </div>
          <div className={styles.metaItem}>
            <dt>Страниц</dt>
            <dd>{book.pages}</dd>
          </div>
          <div className={styles.metaItem}>
            <dt>Наличие</dt>
            <dd>{book.inStock ? 'В наличии' : 'Нет в наличии'}</dd>
          </div>
        </dl>

        <p className={styles.description}>{book.description}</p>

        {book.inStock ? (
          <div className={styles.purchase}>
            <label className={styles.quantityLabel} htmlFor="product-quantity">
              Количество
            </label>
            <div className={styles.purchaseRow}>
              <select
                id="product-quantity"
                className={styles.quantitySelect}
                value={quantity}
                onChange={(event) => setQuantity(Number(event.target.value))}
              >
                {QUANTITY_OPTIONS.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
              <button type="button" className={styles.addButton} onClick={handleAdd}>
                Добавить в корзину
              </button>
            </div>
            {added && (
              <p className={styles.addedNote} role="status">
                Добавлено: {quantity} шт.{' '}
                <Link to="/cart" className={styles.cartLink}>
                  Перейти в корзину
                </Link>
              </p>
            )}
          </div>
        ) : (
          <p className={styles.outOfStockNotice}>
            Товара временно нет в наличии, добавление в корзину недоступно
          </p>
        )}
      </div>
    </article>
  );
}
