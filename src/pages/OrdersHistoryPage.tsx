import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useStore } from '../context/StoreContext';
import { formatOrderDate, formatPrice } from '../domain/format';
import styles from './OrdersHistoryPage.module.css';

export function OrdersHistoryPage() {
  useDocumentTitle('История заказов — Полка');
  const { orders } = useStore();

  if (orders.length === 0) {
    return (
      <EmptyState
        title="У вас пока нет оформленных заказов"
        description="Как только вы оформите первый заказ, он появится в этом списке."
        actionLabel="Перейти в каталог"
        to="/"
      />
    );
  }

  return (
    <>
      <h1 className={styles.title}>История заказов</h1>
      <p className={styles.subtitle}>Всего заказов: {orders.length}</p>

      <ul className={styles.list}>
        {orders.map((order) => (
          <li key={order.id} className={styles.orderCard}>
            <div className={styles.orderInfo}>
              <Link to={`/order/${order.id}`} className={styles.orderId}>
                Заказ {order.id}
              </Link>
              <span className={styles.orderDate}>{formatOrderDate(order.createdAt)}</span>
            </div>

            <div className={styles.orderMeta}>
              <span className={styles.metaItem}>{order.totalItems} шт.</span>
              <span className={styles.metaTotal}>{formatPrice(order.totalPayable)}</span>
            </div>

            <Link to={`/order/${order.id}`} className={styles.detailsLink}>
              Подробнее
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
