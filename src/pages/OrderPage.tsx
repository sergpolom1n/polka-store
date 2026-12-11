import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useStore } from '../context/StoreContext';
import { formatOrderDate, formatPrice } from '../domain/format';
import styles from './OrderPage.module.css';

export function OrderPage() {
  const { id } = useParams<{ id: string }>();
  const { getOrderById } = useStore();
  const order = id ? getOrderById(id) : undefined;

  useDocumentTitle(order ? `Заказ ${order.id} — Полка` : 'Заказ не найден — Полка');

  if (!order) {
    return (
      <EmptyState
        title="Заказ не найден"
        description="Возможно, заказ был удалён, или вы перешли по устаревшей ссылке."
        actionLabel="Перейти к истории заказов"
        to="/orders"
      />
    );
  }

  const { customer } = order;

  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Заказ {order.id}</h1>
          <p className={styles.date}>Оформлен: {formatOrderDate(order.createdAt)}</p>
        </div>
        <span className={styles.status}>Оплачен при получении</span>
      </header>

      <section className={styles.section} aria-labelledby="customer-heading">
        <h2 id="customer-heading" className={styles.sectionTitle}>
          Покупатель
        </h2>
        <dl className={styles.details}>
          <div className={styles.detailRow}>
            <dt>Имя</dt>
            <dd>{customer.name}</dd>
          </div>
          <div className={styles.detailRow}>
            <dt>Телефон</dt>
            <dd>{customer.phone}</dd>
          </div>
          <div className={styles.detailRow}>
            <dt>Email</dt>
            <dd>{customer.email}</dd>
          </div>
          <div className={styles.detailRow}>
            <dt>Получение</dt>
            <dd>
              {customer.deliveryMethod === 'pickup'
                ? 'Самовывоз из магазина'
                : `Доставка: ${customer.city}, ${customer.address}`}
            </dd>
          </div>
          {customer.comment && (
            <div className={styles.detailRow}>
              <dt>Комментарий</dt>
              <dd>{customer.comment}</dd>
            </div>
          )}
        </dl>
      </section>

      <section className={styles.section} aria-labelledby="items-heading">
        <h2 id="items-heading" className={styles.sectionTitle}>
          Купленные книги
        </h2>
        <ul className={styles.items}>
          {order.items.map((item) => (
            <li key={item.productId} className={styles.item}>
              <div className={styles.itemInfo}>
                <Link to={`/product/${item.productId}`} className={styles.itemTitle}>
                  {item.title}
                </Link>
                <span className={styles.itemAuthor}>{item.author}</span>
              </div>
              <span className={styles.itemPrice}>
                {formatPrice(item.unitPrice)} × {item.quantity}
              </span>
              <span className={styles.itemTotal}>{formatPrice(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.totals} aria-label="Итоги заказа">
        <div className={styles.totalRow}>
          <span>Всего товаров</span>
          <span>{order.totalItems} шт.</span>
        </div>
        <div className={styles.totalRow}>
          <span>Сумма без скидки</span>
          <span>{formatPrice(order.subtotalWithoutDiscount)}</span>
        </div>
        <div className={styles.totalRow}>
          <span>Скидка</span>
          <span className={styles.discount}>−{formatPrice(order.totalDiscount)}</span>
        </div>
        <div className={`${styles.totalRow} ${styles.totalPayable}`}>
          <span>Итого к оплате</span>
          <span>{formatPrice(order.totalPayable)}</span>
        </div>
      </section>

      <Link to="/orders" className={styles.backLink}>
        ← К истории заказов
      </Link>
    </article>
  );
}
