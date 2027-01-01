import { useState } from 'react';
import { EyeIcon, EyeOffIcon } from './Icons';
import styles from './PasswordInput.module.css';

export default function PasswordInput({
  id = 'password',
  label = 'Palavra-passe',
  value,
  onChange,
  disabled = false,
  autoComplete = 'current-password',
}) {
  const [visivel, setVisivel] = useState(false);

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>

      <div className={styles.wrapper}>
        <input
          id={id}
          type={visivel ? 'text' : 'password'}
          className={styles.input}
          value={value}
          onChange={onChange}
          disabled={disabled}
          autoComplete={autoComplete}
        />

        <button
          type="button"
          className={styles.toggleBtn}
          onClick={() => setVisivel((atual) => !atual)}
          disabled={disabled}
          aria-pressed={visivel}
          aria-label={visivel ? 'Esconder palavra-passe' : 'Mostrar palavra-passe'}
        >
          {visivel ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
    </div>
  );
}