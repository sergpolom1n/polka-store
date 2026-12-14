import styles from '../pages/CheckoutPage.module.css';

interface CheckoutTextFieldProps {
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

export function CheckoutTextField({
  id,
  label,
  value,
  error,
  type = 'text',
  required = false,
  placeholder,
  maxLength,
  onChange,
}: CheckoutTextFieldProps) {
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
