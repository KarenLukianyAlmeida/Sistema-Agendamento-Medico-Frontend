import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PasswordInput from '../components/PasswordInput';
import { useSessao } from '../context/useSessao';
import { rotaInicialPorRole } from '../utils/rotas';
import styles from './LoginPage.module.css';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [erro, setErro] = useState('');
  const [aEnviar, setAEnviar] = useState(false);

  const controladorRef = useRef(null);
  const { entrar, sessaoExpirada } = useSessao();
  const navigate = useNavigate();

  useEffect(() => () => controladorRef.current?.abort(), []);

  async function handleSubmit(evento) {
    evento.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErro('Preencha email e palavra-passe.');
      return;
    }

    controladorRef.current?.abort();
    const controlador = new AbortController();
    controladorRef.current = controlador;

    setErro('');
    setAEnviar(true);

    try {
      const user = await entrar(email.trim(), password, controlador.signal);
      navigate(rotaInicialPorRole(user?.role), { replace: true });
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setErro(err?.message || 'Não foi possível iniciar sessão.');
    } finally {
      if (!controlador.signal.aborted) setAEnviar(false);
    }
  }

  return (
    <section className={styles.card}>
      <h1 className={styles.title}>Entrar</h1>
      <p className={styles.subtitle}>Aceda à sua conta HealthConnect.</p>

      {sessaoExpirada && !erro && (
        <p className={styles.error} role="alert">
          Sessão expirada. Entre novamente.
        </p>
      )}

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.field}>
          <label htmlFor="email" className={styles.label}>
            Email
          </label>
          <input
            id="email"
            type="email"
            className={styles.input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={aEnviar}
            autoComplete="email"
          />
        </div>

        <PasswordInput
          id="password"
          label="Palavra-passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={aEnviar}
          autoComplete="current-password"
        />

        {erro && (
          <p className={styles.error} role="alert">
            {erro}
          </p>
        )}

        <button type="submit" className={styles.submitBtn} disabled={aEnviar}>
          {aEnviar ? 'A entrar...' : 'Entrar'}
        </button>
      </form>

      <div className={styles.footer}>
        <span>Ainda não tem conta? </span>
        <Link to="/register" className={styles.link}>
          Criar conta
        </Link>
      </div>
    </section>
  );
}