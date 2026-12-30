import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppHeader from '../components/AppHeader';
import { pedido } from '../services/api';
import { useSessao } from '../context/useSessao';

export function ContaPage() {
  const { utilizador, sair, atualizarUtilizador } = useSessao();
  const navigate = useNavigate();

  const [name, setName] = useState(utilizador?.name || '');
  const [email, setEmail] = useState(utilizador?.email || '');
  const [aGuardar, setAGuardar] = useState(false);
  const [aviso, setAviso] = useState('');
  const [erro, setErro] = useState('');

  // Confirmação de eliminação de conta
  const [modalAberto, setModalAberto] = useState(false);
  const [confirmacaoTexto, setConfirmacaoTexto] = useState('');
  const [aEliminar, setAEliminar] = useState(false);
  const [erroEliminar, setErroEliminar] = useState('');

  useEffect(() => {
      if (!aviso) return;
      const timer = setTimeout(() => setAviso(''), 4000);
      return () => clearTimeout(timer);
    }, [aviso]);

  async function handleGuardarPerfil(evento) {
    evento.preventDefault();
    setAviso('');
    setErro('');

    const nomeLimpo = name.trim();
    const emailLimpo = email.trim();

    if (!nomeLimpo || !emailLimpo) {
      setErro('Nome e email são obrigatórios.');
      return;
    }

    setAGuardar(true);
    try {
      const resposta = await pedido(`/users/${utilizador.id}`, {
        metodo: 'PUT',
        corpo: { name: nomeLimpo, email: emailLimpo },
      });

      const atualizado = resposta?.user || { ...utilizador, name: nomeLimpo, email: emailLimpo };
      atualizarUtilizador?.(atualizado);
      setAviso(resposta?.message || 'Dados atualizados com sucesso.');
    } catch (err) {
      setErro(err?.dados?.error || err?.message || 'Não foi possível atualizar os dados.');
    } finally {
      setAGuardar(false);
    }
  }

  async function handleEliminarConta(evento) {
    evento.preventDefault();
    setErroEliminar('');

    if (confirmacaoTexto.trim().toUpperCase() !== 'ELIMINAR') {
      setErroEliminar('Escreva ELIMINAR para confirmar.');
      return;
    }

    setAEliminar(true);
    try {
      await pedido(`/users/${utilizador.id}`, { metodo: 'DELETE' });
      sair?.();
      navigate('/login', { replace: true });
    } catch (err) {
      setErroEliminar(err?.dados?.error || err?.message || 'Não foi possível eliminar a conta.');
      setAEliminar(false);
    }
  }

  return (
    <div className="auth-page">
      <AppHeader />

      <main className="workspace-main">
        <div className="workspace-header">
          <div>
            <h1 className="auth-title" style={{ marginBottom: '0.2rem' }}>
              A minha conta
            </h1>
            <p className="auth-subtitle" style={{ margin: 0 }}>
              Gerir dados pessoais e encerramento da conta.
            </p>
          </div>
        </div>

        {aviso && (
          <p className="auth-status" role="status" aria-live="polite">
            {aviso}
          </p>
        )}

        {erro && (
          <p className="auth-field-error" role="alert">
            {erro}
          </p>
        )}

        <div className="workspace-grid">
          <section className="workspace-card" aria-labelledby="dados-titulo">
            <h2 id="dados-titulo" className="workspace-card-title">
              Dados pessoais
            </h2>
            <p className="auth-subtitle">
              Atualize o seu nome ou endereço de email.
            </p>

            <form className="auth-form" onSubmit={handleGuardarPerfil} noValidate>
              <div className="auth-field">
                <label htmlFor="conta-nome" className="auth-label">
                  Nome completo
                </label>
                <input
                  id="conta-nome"
                  name="name"
                  type="text"
                  className="auth-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={aGuardar}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="conta-email" className="auth-label">
                  Email
                </label>
                <input
                  id="conta-email"
                  name="email"
                  type="email"
                  className="auth-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={aGuardar}
                />
              </div>

              <button type="submit" className="auth-submit-btn" disabled={aGuardar}>
                {aGuardar ? 'A guardar...' : 'Guardar alterações'}
              </button>
            </form>
          </section>

          <section className="workspace-card" aria-labelledby="zona-perigo-titulo">
            <h2 id="zona-perigo-titulo" className="workspace-card-title">
              Encerrar conta
            </h2>
            <p className="auth-subtitle">
              Esta ação remove a sua conta e os registos associados de forma permanente.
            </p>

            <button
              type="button"
              className="app-logout-btn"
              style={{ borderColor: '#991b1b', color: '#991b1b' }}
              onClick={() => {
                setConfirmacaoTexto('');
                setErroEliminar('');
                setModalAberto(true);
              }}
            >
              Eliminar conta
            </button>
          </section>
        </div>

        {modalAberto && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-eliminar-titulo"
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(15, 41, 46, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem',
              zIndex: 100,
            }}
          >
            <div className="workspace-card" style={{ width: '100%', maxWidth: 420 }}>
              <h2 id="modal-eliminar-titulo" className="workspace-card-title">
                Confirmar eliminação
              </h2>
              <p className="auth-subtitle">
                Escreva <strong>ELIMINAR</strong> para apagar permanentemente a conta{' '}
                <strong>{utilizador?.email}</strong>.
              </p>

              <form className="auth-form" onSubmit={handleEliminarConta} noValidate>
                <div className="auth-field">
                  <label htmlFor="confirmar-eliminar" className="auth-label">
                    Confirmação
                  </label>
                  <input
                    id="confirmar-eliminar"
                    type="text"
                    className="auth-input"
                    value={confirmacaoTexto}
                    onChange={(e) => setConfirmacaoTexto(e.target.value)}
                    disabled={aEliminar}
                    autoFocus
                  />
                </div>

                {erroEliminar && (
                  <p className="auth-field-error" role="alert">
                    {erroEliminar}
                  </p>
                )}

                <div className="app-nav" style={{ justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="app-logout-btn"
                    disabled={aEliminar}
                    onClick={() => setModalAberto(false)}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="auth-submit-btn"
                    style={{ width: 'auto', padding: '0 18px', marginTop: 0, backgroundColor: '#991b1b' }}
                    disabled={aEliminar}
                  >
                    {aEliminar ? 'A eliminar...' : 'Apagar conta'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}