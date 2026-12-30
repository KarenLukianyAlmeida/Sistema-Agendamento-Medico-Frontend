import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSessao } from '../context/useSessao';

export default function AppHeader() {
  const { utilizador, sair } = useSessao();
  const [menuAberto, setMenuAberto] = useState(false);

  const destinoMarca =
    utilizador?.role === 'ADMIN' ? '/admin' : '/minhas-consultas';

  function fecharMenu() {
    setMenuAberto(false);
  }

  return (
    <header className="auth-header">
      <div className="auth-header-inner">
        <Link to={destinoMarca} className="auth-brand" onClick={fecharMenu}>
          HealthConnect
        </Link>

        {utilizador && (
          <>
            <button
              type="button"
              className="app-menu-toggle"
              aria-expanded={menuAberto}
              aria-controls="navegacao-principal"
              onClick={() => setMenuAberto((prev) => !prev)}
            >
              {menuAberto ? 'Fechar' : 'Menu'}
            </button>

            <nav
              id="navegacao-principal"
              aria-label="Navegação principal"
              className={`app-nav ${menuAberto ? 'app-nav--open' : ''}`}
            >
              {utilizador.role === 'PATIENT' && (
                <>
                  <Link
                    to="/minhas-consultas"
                    className="app-nav-link"
                    onClick={fecharMenu}
                  >
                    Consultas
                  </Link>
                  <Link
                    to="/conta"
                    className="app-nav-link"
                    onClick={fecharMenu}
                  >
                    Gestão da conta
                  </Link>
                </>
              )}

              {utilizador.role === 'ADMIN' && (
                <Link
                  to="/admin"
                  className="app-nav-link"
                  onClick={fecharMenu}
                >
                  Admin
                </Link>
              )}

              <button
                type="button"
                className="app-logout-btn"
                onClick={() => {
                  fecharMenu();
                  sair?.();
                }}
              >
                Sair
              </button>
            </nav>
          </>
        )}
      </div>
    </header>
  );
}