import { Link, useNavigate } from 'react-router-dom';
import { useSessao } from '../sessao/useSessao';

export default function AppHeader() {
  const { utilizador, sair } = useSessao();
  const navigate = useNavigate();

  function handleSair() {
    sair();
    navigate('/login', { replace: true });
  }

  return (
    <header className="auth-header">
      <div className="auth-header-inner">
        <a href="/index.html" className="auth-brand">
          HealthConnect
        </a>

        <nav className="app-nav" aria-label="Área autenticada">
            <Link to="/consultas" className="app-nav-link">
                Consultas
            </Link>
            {utilizador?.role === 'ADMIN' && (
                <Link to="/admin" className="app-nav-link">
                Admin
                </Link>
            )}
            <button
                type="button"
                onClick={handleSair}
                className="app-logout-btn"
            >
                Sair
            </button>
            </nav>
      </div>
    </header>
  );
}