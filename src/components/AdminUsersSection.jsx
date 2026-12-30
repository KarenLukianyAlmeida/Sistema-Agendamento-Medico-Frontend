import { useMemo, useState } from 'react';
import {
  atualizarUtilizadorAdminApi,
  criarUtilizadorAdminApi,
} from '../services/adminApi';
import ModalConfirmarEliminarUsuario from './ModalConfirmarEliminarUsuario';

const FORM_INICIAL = {
  name: '',
  email: '',
  password: '',
  role: 'PATIENT',
};

export default function AdminUsersSection({
  utilizadores,
  utilizadorAtualId,
  onAtualizar,
  onAviso,
  onErro,
}) {
  const [form, setForm] = useState(FORM_INICIAL);
  const [aCriar, setACriar] = useState(false);

  const [pesquisa, setPesquisa] = useState('');
  const [filtroRole, setFiltroRole] = useState('ALL');

  const [editId, setEditId] = useState(null);
  const [editNome, setEditNome] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [aProcessar, setAProcessar] = useState(false);

  const [utilizadorParaEliminar, setUtilizadorParaEliminar] = useState(null);

  const filtrados = useMemo(() => {
    const termo = pesquisa.trim().toLowerCase();
    return utilizadores.filter((u) => {
      if (filtroRole !== 'ALL' && u.role !== filtroRole) return false;
      if (!termo) return true;
      return (
        (u.name || '').toLowerCase().includes(termo) ||
        (u.email || '').toLowerCase().includes(termo)
      );
    });
  }, [utilizadores, pesquisa, filtroRole]);

  async function handleCriar(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      onErro?.('Preencha nome, email e palavra-passe.');
      return;
    }

    setACriar(true);
    try {
      const res = await criarUtilizadorAdminApi({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });
      setForm(FORM_INICIAL);
      onAviso?.(res?.message || 'Utilizador criado com sucesso.');
      await onAtualizar?.();
    } catch (err) {
      onErro?.(err?.dados?.error || err?.message || 'Erro ao criar utilizador.');
    } finally {
      setACriar(false);
    }
  }

  function iniciarEdicao(u) {
    setEditId(u.id);
    setEditNome(u.name || '');
    setEditEmail(u.email || '');
  }

  async function handleSalvarEdicao(id) {
    if (!editNome.trim() || !editEmail.trim()) {
      onErro?.('Nome e email são obrigatórios.');
      return;
    }

    setAProcessar(true);
    try {
      const res = await atualizarUtilizadorAdminApi(id, {
        name: editNome.trim(),
        email: editEmail.trim(),
      });
      setEditId(null);
      onAviso?.(res?.message || 'Utilizador atualizado.');
      await onAtualizar?.();
    } catch (err) {
      onErro?.(err?.dados?.error || err?.message || 'Erro ao atualizar utilizador.');
    } finally {
      setAProcessar(false);
    }
  }

  return (
    <div className="workspace-grid">
      <section className="workspace-card" aria-labelledby="admin-criar-user-titulo">
        <h2 id="admin-criar-user-titulo" className="workspace-card-title">
          Criar utilizador
        </h2>
        <p className="auth-subtitle">
          Registe contas de paciente, médico ou administrador.
        </p>

        <form className="auth-form" onSubmit={handleCriar} noValidate>
          <div className="auth-field">
            <label htmlFor="user-nome" className="auth-label">Nome completo</label>
            <input
              id="user-nome"
              type="text"
              className="auth-input"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              disabled={aCriar}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="user-email" className="auth-label">Email</label>
            <input
              id="user-email"
              type="email"
              className="auth-input"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              disabled={aCriar}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="user-password" className="auth-label">Palavra-passe inicial</label>
            <input
              id="user-password"
              type="password"
              className="auth-input"
              value={form.password}
              onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
              disabled={aCriar}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="user-role" className="auth-label">Perfil</label>
            <select
              id="user-role"
              className="auth-input"
              value={form.role}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              disabled={aCriar}
            >
              <option value="PATIENT">PATIENT</option>
              <option value="DOCTOR">DOCTOR</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>

          <button type="submit" className="auth-submit-btn" disabled={aCriar}>
            {aCriar ? 'A criar...' : 'Criar utilizador'}
          </button>
        </form>
      </section>

      <section className="workspace-card" aria-labelledby="admin-lista-users-titulo">
        <h2 id="admin-lista-users-titulo" className="workspace-card-title">
          Utilizadores ({filtrados.length})
        </h2>

        <div className="auth-form" style={{ marginBottom: '1rem' }}>
          <div className="auth-field">
            <label htmlFor="user-pesquisa" className="auth-label">Pesquisar</label>
            <input
              id="user-pesquisa"
              type="search"
              className="auth-input"
              value={pesquisa}
              onChange={(e) => setPesquisa(e.target.value)}
              placeholder="Nome ou email..."
            />
          </div>

          <div className="app-nav">
            {['ALL', 'PATIENT', 'DOCTOR', 'ADMIN'].map((role) => (
              <button
                key={role}
                type="button"
                className="app-logout-btn"
                aria-pressed={filtroRole === role}
                onClick={() => setFiltroRole(role)}
              >
                {role === 'ALL' ? 'Todos' : role}
              </button>
            ))}
          </div>
        </div>

        {filtrados.length === 0 ? (
          <p className="auth-subtitle">Nenhum utilizador encontrado.</p>
        ) : (
          <ul className="consultas-lista">
            {filtrados.map((u) => {
              const emEdicao = editId === u.id;
              return (
                <li key={u.id} className="consulta-item">
                  <div className="consulta-meta">
                    {emEdicao ? (
                      <>
                        <input
                          type="text"
                          className="auth-input"
                          value={editNome}
                          onChange={(e) => setEditNome(e.target.value)}
                          disabled={aProcessar}
                        />
                        <input
                          type="email"
                          className="auth-input"
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          disabled={aProcessar}
                        />
                      </>
                    ) : (
                      <>
                        <strong>{u.name}</strong>
                        <span className="auth-subtitle" style={{ margin: 0 }}>
                          {u.email}
                        </span>
                      </>
                    )}
                    <span className="consulta-status">{u.role}</span>
                  </div>

                  <div className="app-nav">
                    {emEdicao ? (
                      <>
                        <button
                          type="button"
                          className="app-logout-btn"
                          disabled={aProcessar}
                          onClick={() => handleSalvarEdicao(u.id)}
                        >
                          Guardar
                        </button>
                        <button
                          type="button"
                          className="app-logout-btn"
                          disabled={aProcessar}
                          onClick={() => setEditId(null)}
                        >
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="app-logout-btn"
                          disabled={aProcessar}
                          onClick={() => iniciarEdicao(u)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="app-logout-btn"
                          disabled={aProcessar || u.id === utilizadorAtualId}
                          onClick={() => setUtilizadorParaEliminar(u)}
                        >
                          Apagar
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <ModalConfirmarEliminarUsuario
        utilizador={utilizadorParaEliminar}
        onFechar={() => setUtilizadorParaEliminar(null)}
        onEliminado={async (_id, mensagem) => {
          setUtilizadorParaEliminar(null);
          onAviso?.(mensagem);
          await onAtualizar?.();
        }}
        onErro={(mensagem) => {
          onErro?.(mensagem);
        }}
      />
    </div>
  );
}