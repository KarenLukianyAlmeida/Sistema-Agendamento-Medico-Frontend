import { useEffect, useState } from 'react';
import { apagarUtilizadorAdminApi } from '../services/adminApi';

export default function ModalConfirmarEliminarUsuario({
  utilizador,
  onFechar,
  onEliminado,
  onErro,
}) {
  const [confirmacao, setConfirmacao] = useState('');
  const [aEliminar, setAEliminar] = useState(false);

  useEffect(() => {
    if (!utilizador) return;

    function handleKeyDown(evento) {
      if (evento.key === 'Escape' && !aEliminar) {
        onFechar?.();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [utilizador, aEliminar, onFechar]);

  if (!utilizador) return null;

  const podeConfirmar = confirmacao.trim().toUpperCase() === 'ELIMINAR';

  async function handleConfirmar(evento) {
    evento.preventDefault();
    if (!podeConfirmar || aEliminar) return;

    setAEliminar(true);
    try {
      const res = await apagarUtilizadorAdminApi(utilizador.id);
      setConfirmacao('');
      onEliminado?.(
        utilizador.id,
        res?.message || 'Utilizador eliminado com sucesso.'
      );
    } catch (err) {
      onErro?.(
        err?.dados?.error || err?.message || 'Não foi possível eliminar o utilizador.'
      );
    } finally {
      setAEliminar(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-eliminar-user-titulo"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 41, 46, 0.48)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        zIndex: 120,
      }}
      onClick={(evento) => {
        if (evento.target === evento.currentTarget && !aEliminar) {
          setConfirmacao('');
          onFechar?.();
        }
      }}
    >
      <div className="workspace-card" style={{ width: '100%', maxWidth: 440 }}>
        <h2 id="modal-eliminar-user-titulo" className="workspace-card-title">
          Confirmar eliminação de utilizador
        </h2>

        <p className="auth-subtitle" style={{ marginBottom: '0.75rem' }}>
          Esta ação é irreversível e remove a conta{' '}
          <strong>{utilizador.name}</strong> ({utilizador.email} ·{' '}
          <strong>{utilizador.role}</strong>), incluindo consultas ou dados de
          agenda associados.
        </p>

        <form className="auth-form" onSubmit={handleConfirmar} noValidate>
          <div className="auth-field">
            <label htmlFor="confirmar-user-eliminar" className="auth-label">
              Escreva <strong>ELIMINAR</strong> para confirmar
            </label>
            <input
              id="confirmar-user-eliminar"
              type="text"
              className="auth-input"
              value={confirmacao}
              onChange={(e) => setConfirmacao(e.target.value)}
              placeholder="ELIMINAR"
              disabled={aEliminar}
              autoFocus
            />
          </div>

          <div className="app-nav" style={{ justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="app-logout-btn"
              disabled={aEliminar}
              onClick={() => {
                setConfirmacao('');
                onFechar?.();
              }}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={!podeConfirmar || aEliminar}
              style={{
                width: 'auto',
                padding: '0 18px',
                marginTop: 0,
                backgroundColor: '#991b1b',
              }}
            >
              {aEliminar ? 'A eliminar...' : 'Apagar utilizador'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}