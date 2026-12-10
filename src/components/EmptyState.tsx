import { Link } from 'react-router-dom';
import styles from './EmptyState.module.css';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  to?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, to, onAction }: EmptyStateProps) {
  return (
    <section className={styles.empty}>
      <p className={styles.emoji} aria-hidden="true">
        📚
      </p>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.description}>{description}</p>
      {to && actionLabel && (
        <Link to={to} className={styles.button}>
          {actionLabel}
        </Link>
      )}
      {!to && actionLabel && onAction && (
        <button type="button" className={styles.button} onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </section>
  );
}
