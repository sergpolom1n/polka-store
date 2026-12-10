import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { calcDiscountPercent } from '../domain/catalog';
import { formatPrice } from '../domain/format';
import { MAX_ITEM_QUANTITY } from '../domain/cart';
import { Book } from '../domain/types';
import styles from './BookCard.module.css';

interface BookCardProps {
  book: Book;
}

export function BookCard({ book }: BookCardProps) {
  const { cartLines, addToCart } = useStore();
  const quantityInCart =
    cartLines.find((line) => line.book.id === book.id)?.quantity ?? 0;
  const discount = calcDiscountPercent(book.price, book.oldPrice);
  const atLimit = quantityInCart >= MAX_ITEM_QUANTITY;

  return (
    <article className={styles.card}>
      <Link to={`/product/${book.id}`} className={styles.coverLink} aria-label={`Открыть книгу «${book.title}»`}>
        <div className={styles.cover} style={{ backgroundColor: book.cover }}>
          <span className={styles.coverAuthor}>{book.author}</span>
          <span className={styles.coverTitle}>{book.title}</span>
        </div>
      </Link>

      {discount !== null && (
        <span className={styles.discount}>−{discount}%</span>
      )}
      {!book.inStock && <span className={styles.outOfStock}>Нет в наличии</span>}

      <div className={styles.body}>
        <h3 className={styles.title}>
          <Link to={`/product/${book.id}`} className={styles.titleLink}>
            {book.title}
          </Link>
        </h3>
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
        </div>

        {book.inStock ? (
          quantityInCart > 0 ? (
            <div className={styles.cartActions}>
              <span className={styles.inCart}>В корзине: {quantityInCart} шт.</span>
              {!atLimit && (
                <button
                  type="button"
                  className={styles.addButton}
                  onClick={() => addToCart(book.id)}
                  aria-label={`Добавить ещё одну книгу «${book.title}» в корзину`}
                >
                  +1
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              className={styles.addButton}
              onClick={() => addToCart(book.id)}
            >
              В корзину
            </button>
          )
        ) : (
          <p className={styles.stockNote}>Оформление недоступно</p>
        )}
      </div>
    </article>
  );
}
