import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import { useSessao } from '../context/useSessao';

const CAMPOS_INICIAIS = {
  email: '',
  password: '',
};

function rotaPorRole(role) {
  if (role === 'ADMIN') return '/admin';
  if (role === 'PATIENT') return '/minhas-consultas';
  return '/minhas-consultas';
}

export function LoginPage() {
  const [campos, setCampos] = useState(CAMPOS_INICIAIS);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [aEnviar, setAEnviar] = useState(false);

  const { entrar, sessaoExpirada } = useSessao();
  const navigate = useNavigate();
  const location = useLocation();

  function handleChange(evento) {
    const { name, value } = evento.target;

    setCampos((prev) => ({ ...prev, [name]: value }));
    setErros((prev) => ({ ...prev, [name]: undefined }));
    setErroGeral('');
  }

  function validar() {
    const novosErros = {};

    if (!campos.email.trim()) {
      novosErros.email = 'Email e palavra-passe são obrigatórios.';
    }

    if (!campos.password.trim()) {
      novosErros.password = 'Email e palavra-passe são obrigatórios.';
    }

    return novosErros;
  }

  async function handleSubmit(evento) {
    evento.preventDefault();

    const novosErros = validar();
    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      return;
    }

    setErros({});
    setErroGeral('');
    setAEnviar(true);

    try {
      const utilizadorLogado = await entrar(campos.email.trim(), campos.password);
      const destino = location.state?.de || rotaPorRole(utilizadorLogado?.role);
      navigate(destino, { replace: true });
    } catch (erro) {
      setErroGeral(
        erro?.dados?.error ||
          erro?.message ||
          'Não foi possível iniciar sessão.'
      );
    } finally {
      setAEnviar(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to book appointments and manage your care."
      footer={
        <p>
          New to HealthConnect?{' '}
          <Link to="/register" className="auth-link">
            Register
          </Link>
        </p>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {sessaoExpirada && !erroGeral && (
          <p className="auth-field-error" role="alert">
            A sua sessão expirou. Inicie sessão novamente.
          </p>
        )}

        <div className="auth-field">
          <label htmlFor="login-email" className="auth-label">
            Email address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            className="auth-input"
            value={campos.email}
            onChange={handleChange}
            placeholder="you@example.com"
            autoComplete="email"
            disabled={aEnviar}
            aria-invalid={Boolean(erros.email)}
            aria-describedby={erros.email ? 'erro-login-email' : undefined}
          />
          {erros.email && (
            <p id="erro-login-email" className="auth-field-error" role="alert">
              {erros.email}
            </p>
          )}
        </div>

        <PasswordInput
          id="login-password"
          name="password"
          label="Password"
          value={campos.password}
          onChange={handleChange}
          autoComplete="current-password"
          error={erros.password}
          errorId="erro-login-password"
        />

        <div className="auth-forgot-row">
          <a href="#/login" className="auth-link">
            Forgot password?
          </a>
        </div>

        {erroGeral && (
          <p className="auth-field-error" role="alert">
            {erroGeral}
          </p>
        )}

        <button type="submit" className="auth-submit-btn" disabled={aEnviar}>
          {aEnviar ? 'Logging in...' : 'Log in'}
        </button>
      </form>
    </AuthLayout>
  );
}