import { Link, Outlet } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import styles from './Layout.module.css';

export function Layout() {
  const { cartSummary } = useStore();

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.container}>
          <Link to="/" className={styles.logo}>
            Полка
          </Link>
          <nav className={styles.nav} aria-label="Основная навигация">
            <Link to="/orders" className={styles.navLink}>
              История заказов
            </Link>
            <Link to="/cart" className={styles.navLink}>
              Корзина
              <span className={styles.badge} aria-label={`Товаров в корзине: ${cartSummary.totalItems}`}>
                {cartSummary.totalItems}
              </span>
            </Link>
          </nav>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.container}>
          <Outlet />
        </div>
      </main>

      <footer className={styles.footer}>
        <div className={styles.container}>
          <span>«Полка» — книжный интернет-магазин</span>
          <span className={styles.footerMuted}>Каталог из 28 книг · Доставка по России</span>
        </div>
      </footer>
    </div>
  );
}
