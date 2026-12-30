import { useEffect, useMemo, useState } from 'react';
import AppHeader from '../components/AppHeader';
import AdminConsultasSection from '../components/AdminConsultasSection';
import AdminSlotsSection from '../components/AdminSlotsSection';
import AdminUsersSection from '../components/AdminUsersSection';
import ModalCancelarConsulta from '../components/ModalCancelarConsulta';
import { buscarCatalogoAdmin, normalizarLista } from '../services/adminApi';
import { useSessao } from '../context/useSessao';

export function AdminDashboardPage() {
  const { utilizador } = useSessao();

  const [aba, setAba] = useState('CONSULTAS'); // 'CONSULTAS' | 'SLOTS' | 'USERS'
  const [consultas, setConsultas] = useState([]);
  const [utilizadores, setUtilizadores] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [aviso, setAviso] = useState('');
  const [erro, setErro] = useState('');
  const [consultaCancelar, setConsultaCancelar] = useState(null);

  function carregarTudo(signal) {
    buscarCatalogoAdmin(signal).then(([resCons, resUsers, resMed]) => {
      if (signal?.aborted) return;

      if (resCons.status === 'fulfilled') {
        setConsultas(normalizarLista(resCons.value, ['appointments', 'data']));
      }
      if (resUsers.status === 'fulfilled') {
        setUtilizadores(normalizarLista(resUsers.value, ['users', 'data']));
      }
      if (resMed.status === 'fulfilled') {
        setMedicos(normalizarLista(resMed.value, ['doctors', 'data']));
      }
    });
  }

  useEffect(() => {
    const ctrl = new AbortController();
    carregarTudo(ctrl.signal);
    return () => ctrl.abort();
  }, []);

  useEffect(() => {
    if (!aviso) return;
    const timer = setTimeout(() => setAviso(''), 4000);
    return () => clearTimeout(timer);
  }, [aviso]);

  useEffect(() => {
    if (!erro) return;
    const timer = setTimeout(() => setErro(''), 6000);
    return () => clearTimeout(timer);
  }, [erro]);

  const pacientes = useMemo(
    () => utilizadores.filter((u) => u.role === 'PATIENT'),
    [utilizadores]
  );

  function handleCancelada(id, motivo, mensagem) {
    setConsultas((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, status: 'CANCELLED', cancellationReason: motivo } : c
      )
    );
    setConsultaCancelar(null);
    setErro('');
    setAviso(mensagem || 'Consulta cancelada com sucesso.');
  }

  return (
    <div className="auth-page">
      <AppHeader />

      <main className="workspace-main">
        <div className="workspace-header">
          <div>
            <h1 className="auth-title" style={{ marginBottom: '0.2rem' }}>
              Painel administrativo
            </h1>
            <p className="auth-subtitle" style={{ margin: 0 }}>
              Sessão ativa: {utilizador?.name}
            </p>
          </div>

          <div className="admin-tabs" role="tablist" aria-label="Secções do painel">
            <button
              type="button"
              role="tab"
              aria-selected={aba === 'CONSULTAS'}
              className="app-logout-btn"
              aria-pressed={aba === 'CONSULTAS'}
              onClick={() => setAba('CONSULTAS')}
            >
              Consultas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={aba === 'SLOTS'}
              className="app-logout-btn"
              aria-pressed={aba === 'SLOTS'}
              onClick={() => setAba('SLOTS')}
            >
              Slots / Agenda
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={aba === 'USERS'}
              className="app-logout-btn"
              aria-pressed={aba === 'USERS'}
              onClick={() => setAba('USERS')}
            >
              Utilizadores
            </button>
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

        {aba === 'CONSULTAS' && (
          <AdminConsultasSection
            consultas={consultas}
            medicos={medicos}
            pacientes={pacientes}
            onAtualizar={() => carregarTudo()}
            onPedirCancelar={(consulta) => setConsultaCancelar(consulta)}
            onAviso={(msg) => {
              setErro('');
              setAviso(msg);
            }}
            onErro={(msg) => {
              setAviso('');
              setErro(msg);
            }}
          />
        )}

        {aba === 'SLOTS' && (
          <AdminSlotsSection
            medicos={medicos}
            onAviso={(msg) => {
              setErro('');
              setAviso(msg);
            }}
            onErro={(msg) => {
              setAviso('');
              setErro(msg);
            }}
          />
        )}

        {aba === 'USERS' && (
          <AdminUsersSection
            utilizadores={utilizadores}
            utilizadorAtualId={utilizador?.id}
            onAtualizar={() => carregarTudo()}
            onAviso={(msg) => {
              setErro('');
              setAviso(msg);
            }}
            onErro={(msg) => {
              setAviso('');
              setErro(msg);
            }}
          />
        )}

        <ModalCancelarConsulta
          consulta={consultaCancelar}
          onFechar={() => setConsultaCancelar(null)}
          onCancelada={handleCancelada}
        />
      </main>
    </div>
  );
}