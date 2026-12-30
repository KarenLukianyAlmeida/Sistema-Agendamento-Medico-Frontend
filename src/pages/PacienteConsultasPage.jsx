import { useEffect, useMemo, useState } from 'react';
import AppHeader from '../components/AppHeader';
import FormAgendarConsulta from '../components/FormAgendarConsultas';
import ModalCancelarConsulta from '../components/ModalCancelarConsulta';
import {
  formatarData,
  listarConsultasPaciente,
  normalizarLista,
  obterDataConsulta,
} from '../services/consultasApi';
import { useSessao } from '../context/useSessao';

export function PacienteConsultasPage() {
  const { utilizador } = useSessao();
  const [consultas, setConsultas] = useState([]);
  const [aba, setAba] = useState('UPCOMING');
  const [aCarregar, setACarregar] = useState(true);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');
  const [consultaCancelar, setConsultaCancelar] = useState(null);
  const [agoraRef, setAgoraRef] = useState(() => Date.now());

  function sincronizarConsultas(signal) {
    if (!utilizador?.id) return;
    listarConsultasPaciente(utilizador.id, signal)
      .then((dados) => {
        if (signal?.aborted) return;
        setConsultas(normalizarLista(dados, ['appointments', 'data']));
        setAgoraRef(Date.now());
        setErro('');
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setErro(err?.dados?.error || 'Não foi possível carregar as consultas.');
        }
      })
      .finally(() => {
        if (!signal?.aborted) setACarregar(false);
      });
  }

  useEffect(() => {
    const ctrl = new AbortController();
    sincronizarConsultas(ctrl.signal);
    return () => ctrl.abort();
  }, [utilizador?.id]);

  const consultasVisiveis = useMemo(() => {
    return consultas.filter((c) => {
      const cancelada = String(c.status).toUpperCase() === 'CANCELLED';
      if (aba === 'CANCELLED') return cancelada;
      if (cancelada) return false;
      const dataStr = obterDataConsulta(c);
      const ts = dataStr ? new Date(dataStr).getTime() : NaN;
      return Number.isNaN(ts) || ts >= agoraRef;
    });
  }, [consultas, aba, agoraRef]);

  function handleCancelada(id, motivo, mensagem) {
    setConsultas((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: 'CANCELLED', cancellationReason: motivo } : c))
    );
    setConsultaCancelar(null);
    setAviso(mensagem || 'Consulta cancelada com sucesso.');
  }

  return (
    <div className="auth-page">
      <AppHeader />

      <main className="workspace-main">
        <div className="workspace-header">
          <div>
            <h1 className="auth-title" style={{ marginBottom: '0.2rem' }}>As minhas consultas</h1>
            <p className="auth-subtitle" style={{ margin: 0 }}>Olá, {utilizador?.name}</p>
          </div>
        </div>

        {aviso && <p className="auth-status" role="status" aria-live="polite">{aviso}</p>}
        {erro && <p className="auth-field-error" role="alert">{erro}</p>}

        <div className="workspace-grid">
          <FormAgendarConsulta
            patientId={utilizador?.id}
            onSucesso={(msg) => {
              setAviso(msg);
              setErro('');
              setAba('UPCOMING');
              sincronizarConsultas();
            }}
            onErro={(msg) => setErro(msg)}
          />

          <section className="workspace-card" aria-labelledby="lista-titulo">
            <h2 id="lista-titulo" className="workspace-card-title">
              {aba === 'UPCOMING' ? 'Consultas por vir' : 'Consultas canceladas'}
            </h2>

            <div className="app-nav" style={{ marginBottom: '1rem' }}>
              <button type="button" className="app-logout-btn" aria-pressed={aba === 'UPCOMING'} onClick={() => setAba('UPCOMING')}>
                Por vir
              </button>
              <button type="button" className="app-logout-btn" aria-pressed={aba === 'CANCELLED'} onClick={() => setAba('CANCELLED')}>
                Canceladas
              </button>
            </div>

            {aCarregar ? (
              <p className="auth-status" role="status">A carregar consultas...</p>
            ) : consultasVisiveis.length === 0 ? (
              <p className="auth-subtitle">
                {aba === 'UPCOMING' ? 'Não tens consultas marcadas.' : 'Não tens consultas canceladas.'}
              </p>
            ) : (
              <ul className="consultas-lista">
                {consultasVisiveis.map((c) => {
                  const cancelada = String(c.status).toUpperCase() === 'CANCELLED';
                  return (
                    <li key={c.id} className="consulta-item">
                      <div className="consulta-meta">
                        <strong>{formatarData(obterDataConsulta(c))}</strong>
                        <span className="auth-subtitle" style={{ margin: 0 }}>
                          {c.slot?.doctor?.user?.name || c.doctor?.name || 'Médico'}
                        </span>
                        {cancelada && (
                          <>
                            <span className="consulta-status consulta-status--cancelada">Cancelada</span>
                            {c.cancellationReason && (
                              <span className="auth-subtitle" style={{ margin: 0 }}>
                                Motivo: {c.cancellationReason}
                              </span>
                            )}
                          </>
                        )}
                      </div>
                      {!cancelada && (
                        <button type="button" className="app-logout-btn" onClick={() => setConsultaCancelar(c)}>
                          Cancelar
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <ModalCancelarConsulta
          consulta={consultaCancelar}
          onFechar={() => setConsultaCancelar(null)}
          onCancelada={handleCancelada}
        />
      </main>
    </div>
  );
}