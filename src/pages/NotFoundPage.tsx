import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { EmptyState } from '../components/EmptyState';

export function NotFoundPage() {
  useDocumentTitle('404 — Страница не найдена — Полка');

  return (
    <EmptyState
      title="404 — Страница не найдена"
      description="Такой страницы не существует. Возможно, она была перемещена или удалена."
      actionLabel="Перейти в каталог"
      to="/"
    />
  );
}
