import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useStore } from '../context/StoreContext';
import { validateCheckoutForm } from '../domain/checkout';
import { formatPrice } from '../domain/format';
import { CheckoutFormErrors, CheckoutFormInput, DeliveryMethod } from '../domain/types';
import styles from './CheckoutPage.module.css';

const EMPTY_FORM: CheckoutFormInput = {
  name: '',
  email: '',
  phone: '',
  deliveryMethod: 'pickup',
  city: '',
  address: '',
  comment: '',
};

interface FieldProps {
  id: string;
  label: string;
  value: string;
  error?: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  maxLength?: number;
  onChange: (value: string) => void;
}

function TextField({
  id,
  label,
  value,
  error,
  type = 'text',
  required = false,
  placeholder,
  maxLength,
  onChange,
}: FieldProps) {
  const errorId = `${id}-error`;
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
        {required && <span className={styles.required}> *</span>}
      </label>
      <input
        id={id}
        type={type}
        className={`${styles.input} ${error ? styles.inputInvalid : ''}`}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function CheckoutPage() {
  useDocumentTitle('Оформление заказа — Полка');
  const navigate = useNavigate();
  const { cartLines, cartSummary, submitOrder } = useStore();

  const [form, setForm] = useState<CheckoutFormInput>(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);

  const errors: CheckoutFormErrors = submitted ? validateCheckoutForm(form) : {};
  const canSubmit = cartLines.length > 0 && !cartSummary.hasOutOfStock;

  const updateField = <K extends keyof CheckoutFormInput>(key: K, value: CheckoutFormInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleMethodChange = (method: DeliveryMethod) => {
    setForm((prev) => ({ ...prev, deliveryMethod: method }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(validateCheckoutForm(form)).length > 0 || !canSubmit) {
      return;
    }
    const order = submitOrder(form);
    if (order) {
      navigate(`/order/${order.id}`);
    }
  };

  return (
    <>
      <h1 className={styles.title}>Оформление заказа</h1>

      {cartLines.length === 0 ? (
        <p className={styles.emptyCart}>Корзина пуста — добавьте книги перед оформлением.</p>
      ) : (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <TextField
            id="checkout-name"
            label="Имя"
            value={form.name}
            error={errors.name}
            required
            maxLength={60}
            placeholder="Иван Иванов"
            onChange={(value) => updateField('name', value)}
          />
          <TextField
            id="checkout-email"
            label="Электронная почта"
            type="email"
            value={form.email}
            error={errors.email}
            required
            placeholder="ivan@example.ru"
            onChange={(value) => updateField('email', value)}
          />
          <TextField
            id="checkout-phone"
            label="Телефон"
            type="tel"
            value={form.phone}
            error={errors.phone}
            required
            placeholder="+7 999 123-45-67"
            onChange={(value) => updateField('phone', value)}
          />

          <fieldset className={styles.fieldset}>
            <legend className={styles.label}>Способ получения</legend>
            <div className={styles.radioRow}>
              <label className={styles.radioLabel}>
                <input
                  type="radio"
                  name="deliveryMethod"
                  value="pickup"
                  checked={form.deliveryMethod === 'pickup'}
                  onChange={() => handleMethodChange('pickup')}
                />
                <span>Самовывоз</span>
              </label>
              <label className={styles.radioLabel}>
                <input
                  type="radio"
                  name="deliveryMethod"
                  value="delivery"
                  checked={form.deliveryMethod === 'delivery'}
                  onChange={() => handleMethodChange('delivery')}
                />
                <span>Доставка</span>
              </label>
            </div>
          </fieldset>

          {form.deliveryMethod === 'delivery' && (
            <>
              <TextField
                id="checkout-city"
                label="Город"
                value={form.city}
                error={errors.city}
                required
                maxLength={60}
                placeholder="Москва"
                onChange={(value) => updateField('city', value)}
              />
              <TextField
                id="checkout-address"
                label="Адрес доставки"
                value={form.address}
                error={errors.address}
                required
                maxLength={150}
                placeholder="ул. Тверская, д. 1, кв. 5"
                onChange={(value) => updateField('address', value)}
              />
            </>
          )}

          <div className={styles.field}>
            <label className={styles.label} htmlFor="checkout-comment">
              Комментарий
            </label>
            <textarea
              id="checkout-comment"
              className={`${styles.textarea} ${errors.comment ? styles.inputInvalid : ''}`}
              value={form.comment}
              rows={3}
              maxLength={300}
              placeholder="Необязательно: пожелания к заказу"
              aria-invalid={errors.comment ? 'true' : undefined}
              aria-describedby={errors.comment ? 'checkout-comment-error' : undefined}
              onChange={(event) => updateField('comment', event.target.value)}
            />
            {errors.comment && (
              <p id="checkout-comment-error" className={styles.error} role="alert">
                {errors.comment}
              </p>
            )}
          </div>

          <p className={styles.total}>
            К оплате: <strong>{formatPrice(cartSummary.totalPayable)}</strong>
          </p>

          <button type="submit" className={styles.submit} disabled={!canSubmit}>
            Подтвердить заказ
          </button>

          {!canSubmit && (
            <p className={styles.blocked} role="alert">
              {cartSummary.hasOutOfStock
                ? 'В корзине есть товары не в наличии — оформление недоступно'
                : 'Корзина пуста'}
            </p>
          )}
        </form>
      )}
    </>
  );
}
