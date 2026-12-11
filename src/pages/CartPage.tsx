import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../domain/format';
import { MAX_ITEM_QUANTITY, MIN_ITEM_QUANTITY } from '../domain/cart';
import styles from './CartPage.module.css';

export function CartPage() {
  useDocumentTitle('Корзина — Полка');
  const { cartLines, cartSummary, updateCartQuantity, removeFromCart } = useStore();

  if (cartLines.length === 0) {
    return (
      <EmptyState
        title="Корзина пуста"
        description="Добавьте книги из каталога, чтобы оформить заказ."
        actionLabel="Перейти в каталог"
        to="/"
      />
    );
  }

  return (
    <>
      <h1 className={styles.title}>Корзина</h1>

      <div className={styles.layout}>
        <ul className={styles.list}>
          {cartLines.map((line) => {
            const canIncrease = line.quantity < MAX_ITEM_QUANTITY && line.book.inStock;
            return (
              <li key={line.book.id} className={styles.line}>
                <div
                  className={styles.cover}
                  style={{ backgroundColor: line.book.cover }}
                  aria-hidden="true"
                />

                <div className={styles.lineInfo}>
                  <Link to={`/product/${line.book.id}`} className={styles.lineTitle}>
                    {line.book.title}
                  </Link>
                  <p className={styles.lineAuthor}>{line.book.author}</p>
                  <p className={styles.linePrice}>Цена за шт.: {formatPrice(line.book.price)}</p>
                  {!line.book.inStock && (
                    <p className={styles.stockWarning} role="alert">
                      Товар закончился на складе — удалите позицию для оформления заказа
                    </p>
                  )}
                </div>

                <div className={styles.quantityControl}>
                  <button
                    type="button"
                    className={styles.stepButton}
                    onClick={() => updateCartQuantity(line.book.id, line.quantity - 1)}
                    disabled={line.quantity <= MIN_ITEM_QUANTITY}
                    aria-label={`Уменьшить количество книги «${line.book.title}»`}
                  >
                    −
                  </button>
                  <span className={styles.quantityValue} aria-live="polite">
                    {line.quantity}
                  </span>
                  <button
                    type="button"
                    className={styles.stepButton}
                    onClick={() => updateCartQuantity(line.book.id, line.quantity + 1)}
                    disabled={!canIncrease}
                    aria-label={`Увеличить количество книги «${line.book.title}»`}
                  >
                    +
                  </button>
                </div>

                <div className={styles.lineRight}>
                  <span className={styles.lineTotal}>{formatPrice(line.lineTotal)}</span>
                  {line.lineDiscount > 0 && (
                    <span className={styles.lineOriginal}>
                      {formatPrice(line.lineOriginalTotal)}
                    </span>
                  )}
                  <button
                    type="button"
                    className={styles.removeButton}
                    onClick={() => removeFromCart(line.book.id)}
                    aria-label={`Удалить ${line.book.title} из корзины`}
                  >
                    Удалить
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        <aside className={styles.summary} aria-label="Итоги заказа">
          <h2 className={styles.summaryTitle}>Итого</h2>
          <dl className={styles.summaryList}>
            <div className={styles.summaryRow}>
              <dt>Всего товаров</dt>
              <dd>{cartSummary.totalItems} шт.</dd>
            </div>
            <div className={styles.summaryRow}>
              <dt>Сумма без скидки</dt>
              <dd>{formatPrice(cartSummary.subtotalWithoutDiscount)}</dd>
            </div>
            <div className={styles.summaryRow}>
              <dt>Скидка</dt>
              <dd className={styles.discountValue}>−{formatPrice(cartSummary.totalDiscount)}</dd>
            </div>
            <div className={`${styles.summaryRow} ${styles.summaryTotal}`}>
              <dt>Итого к оплате</dt>
              <dd>{formatPrice(cartSummary.totalPayable)}</dd>
            </div>
          </dl>

          {cartSummary.hasOutOfStock && (
            <p className={styles.blockedNotice} role="alert">
              Есть товары не в наличии — оформление заказа недоступно
            </p>
          )}

          {cartSummary.hasOutOfStock ? (
            <span className={`${styles.checkoutLink} ${styles.checkoutDisabled}`} aria-disabled="true">
              Перейти к оформлению
            </span>
          ) : (
            <Link to="/checkout" className={styles.checkoutLink}>
              Перейти к оформлению
            </Link>
          )}
        </aside>
      </div>
    </>
  );
}
