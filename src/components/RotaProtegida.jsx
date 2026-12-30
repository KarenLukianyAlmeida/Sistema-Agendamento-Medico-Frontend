import { Link, Navigate, useLocation } from 'react-router-dom';
import { useSessao } from '../context/useSessao';

export default function RotaProtegida({ children, rolesPermitidas }) {
  const { utilizador, aVerificar } = useSessao();
  const location = useLocation();

  if (aVerificar) {
    return (
      <main className="auth-main">
        <p className="auth-status" role="status" aria-live="polite">
          A verificar sessão...
        </p>
      </main>
    );
  }

  if (!utilizador) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ de: location.pathname }}
      />
    );
  }

  if (rolesPermitidas && !rolesPermitidas.includes(utilizador.role)) {
    return (
      <main className="auth-main">
        <section className="auth-card" aria-labelledby="acesso-negado-titulo">
          <h1 id="acesso-negado-titulo" className="auth-title">
            Acesso negado
          </h1>
          <p className="auth-field-error" role="alert">
            O seu perfil ({utilizador.role}) não tem permissão para aceder a esta área.
          </p>
          <div className="auth-card-footer">
            <Link to="/consultas" className="auth-link">
              Voltar para consultas
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return children;
}