import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import { pedido } from '../services/api';

const CAMPOS_INICIAIS = {
  name: '',
  email: '',
  password: '',
};

export function RegisterPage() {
  const [campos, setCampos] = useState(CAMPOS_INICIAIS);
  const [erros, setErros] = useState({});
  const [mensagem, setMensagem] = useState('');
  const [erroGeral, setErroGeral] = useState('');
  const [aEnviar, setAEnviar] = useState(false);

  function handleChange(evento) {
    const { name, value } = evento.target;

    setCampos((prev) => ({ ...prev, [name]: value }));
    setErros((prev) => ({ ...prev, [name]: undefined }));
    setMensagem('');
    setErroGeral('');
  }

  function validar() {
    const novosErros = {};

    if (!campos.name.trim()) {
      novosErros.name = 'Nome, email e palavra-passe são obrigatórios.';
    }

    if (!campos.email.trim()) {
      novosErros.email = 'Nome, email e palavra-passe são obrigatórios.';
    }

    if (!campos.password.trim()) {
      novosErros.password = 'Nome, email e palavra-passe são obrigatórios.';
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
    setMensagem('');
    setAEnviar(true);

    try {
      const dados = await pedido('/auth/register', {
        metodo: 'POST',
        corpo: {
          name: campos.name.trim(),
          email: campos.email.trim(),
          password: campos.password,
        },
      });

      setCampos(CAMPOS_INICIAIS);
      setMensagem(dados?.message || 'Conta de paciente criada com sucesso.');
    } catch (erro) {
      setErroGeral(
        erro?.dados?.error ||
          erro?.message ||
          'Erro inesperado ao registar o utilizador.'
      );
    } finally {
      setAEnviar(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Register as a patient to book appointments and manage your care."
      footer={
        <p>
          Already have an account?{' '}
          <Link to="/login" className="auth-link">
            Log in
          </Link>
        </p>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="auth-field">
          <label htmlFor="register-name" className="auth-label">
            Full name
          </label>
          <input
            id="register-name"
            name="name"
            type="text"
            className="auth-input"
            value={campos.name}
            onChange={handleChange}
            placeholder="Your full name"
            autoComplete="name"
            disabled={aEnviar}
            aria-invalid={Boolean(erros.name)}
            aria-describedby={erros.name ? 'erro-name' : undefined}
          />
          {erros.name && (
            <p id="erro-name" className="auth-field-error" role="alert">
              {erros.name}
            </p>
          )}
        </div>

        <div className="auth-field">
          <label htmlFor="register-email" className="auth-label">
            Email address
          </label>
          <input
            id="register-email"
            name="email"
            type="email"
            className="auth-input"
            value={campos.email}
            onChange={handleChange}
            placeholder="you@example.com"
            autoComplete="email"
            disabled={aEnviar}
            aria-invalid={Boolean(erros.email)}
            aria-describedby={erros.email ? 'erro-email' : undefined}
          />
          {erros.email && (
            <p id="erro-email" className="auth-field-error" role="alert">
              {erros.email}
            </p>
          )}
        </div>

        <PasswordInput
          id="register-password"
          name="password"
          label="Password"
          value={campos.password}
          onChange={handleChange}
          autoComplete="new-password"
          error={erros.password}
          errorId="erro-password"
        />

        {erroGeral && (
          <p className="auth-field-error" role="alert">
            {erroGeral}
          </p>
        )}

        {mensagem && (
          <p className="auth-status" role="status" aria-live="polite">
            {mensagem}
          </p>
        )}

        <button type="submit" className="auth-submit-btn" disabled={aEnviar}>
          {aEnviar ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </AuthLayout>
  );
}