import { useEffect, useMemo, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { pedido } from '../services/api';
import { useSessao } from '../sessao/useSessao';

function normalizarLista(dados, chaves) {
  if (Array.isArray(dados)) return dados;
  for (const chave of chaves) {
    if (Array.isArray(dados?.[chave])) return dados[chave];
  }
  return [];
}

function rotaListagemPorRole(utilizador) {
  if (!utilizador) return null;
  if (utilizador.role === 'ADMIN') return '/appointments';
  if (utilizador.role === 'DOCTOR') {
    const doctorId = utilizador.doctorId || utilizador.id;
    return `/appointments/doctor/${doctorId}`;
  }
  return `/appointments/patient/${utilizador.id}`;
}

function formatarData(valor) {
  if (!valor) return 'Horário a confirmar';
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return 'Horário a confirmar';
  return data.toLocaleString('pt-PT', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

function rotuloEstado(estado) {
  const normalizado = String(estado || 'SCHEDULED').toUpperCase();
  if (normalizado === 'CANCELLED' || normalizado === 'CANCELADA') {
    return { texto: 'Cancelada', cancelada: true };
  }
  return { texto: 'Agendada', cancelada: false };
}

export function ConsultasPage() {
  const { utilizador } = useSessao();
  const podeAgendar =
    utilizador?.role === 'PATIENT' || utilizador?.role === 'ADMIN';

  const [consultas, setConsultas] = useState([]);
  const [aCarregarConsultas, setACarregarConsultas] = useState(true);
  const [erroLista, setErroLista] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [aCancelarId, setACancelarId] = useState(null);

  const [especialidades, setEspecialidades] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [especialidadeId, setEspecialidadeId] = useState('');
  const [medicoId, setMedicoId] = useState('');
  const [horarios, setHorarios] = useState([]);
  const [slotId, setSlotId] = useState('');
  const [aEnviar, setAEnviar] = useState(false);
  const [erroForm, setErroForm] = useState('');

  const mapaMedicos = useMemo(() => {
    const mapa = new Map();
    for (const m of medicos) {
      if (m?.id) mapa.set(String(m.id), m);
    }
    return mapa;
  }, [medicos]);

  async function recarregarConsultas() {
    const caminho = rotaListagemPorRole(utilizador);
    if (!caminho) return;

    setACarregarConsultas(true);
    setErroLista('');

    try {
      const dados = await pedido(caminho);
      setConsultas(normalizarLista(dados, ['appointments', 'data']));
    } catch (err) {
      setErroLista(
        err?.dados?.error ||
          err?.message ||
          'Não foi possível carregar as consultas.'
      );
    } finally {
      setACarregarConsultas(false);
    }
  }

  useEffect(() => {
    const caminho = rotaListagemPorRole(utilizador);
    if (!caminho) return;

    const controlador = new AbortController();

    pedido(caminho, { sinal: controlador.signal })
      .then((dados) => {
        if (controlador.signal.aborted) return;
        setConsultas(normalizarLista(dados, ['appointments', 'data']));
        setErroLista('');
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setErroLista(
            err?.dados?.error ||
              err?.message ||
              'Não foi possível carregar as consultas.'
          );
        }
      })
      .finally(() => {
        if (!controlador.signal.aborted) {
          setACarregarConsultas(false);
        }
      });

    return () => controlador.abort();
  }, [utilizador]);

  useEffect(() => {
    const controlador = new AbortController();

    Promise.allSettled([
      pedido('/specialties', { sinal: controlador.signal }),
      pedido('/doctors', { sinal: controlador.signal }),
    ]).then(([resEsp, resMed]) => {
      if (controlador.signal.aborted) return;

      if (resEsp.status === 'fulfilled') {
        setEspecialidades(normalizarLista(resEsp.value, ['specialties', 'data']));
      }
      if (resMed.status === 'fulfilled') {
        setMedicos(normalizarLista(resMed.value, ['doctors', 'data']));
      }
    });

    return () => controlador.abort();
  }, []);

  const medicosFiltrados = useMemo(() => {
    if (!especialidadeId) return medicos;
    return medicos.filter((m) => {
      const esp = m.specialtyId ?? m.specialty?.id ?? m.specialty;
      return String(esp) === String(especialidadeId);
    });
  }, [medicos, especialidadeId]);

  useEffect(() => {
    if (!medicoId) return;

    const controlador = new AbortController();
    pedido(`/doctors/${medicoId}/availability`, { sinal: controlador.signal })
      .then((dados) => {
        if (controlador.signal.aborted) return;
        const lista = normalizarLista(dados, ['availability', 'slots', 'data']);
        setHorarios(lista.filter((s) => s?.isAvailable !== false));
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setHorarios([]);
      });

    return () => controlador.abort();
  }, [medicoId]);

  async function handleAgendar(evento) {
    evento.preventDefault();
    setErroForm('');
    setMensagem('');

    if (!medicoId || !slotId) {
      setErroForm('Selecione um médico e um horário disponível.');
      return;
    }

    setAEnviar(true);
    try {
      const res = await pedido('/appointments', {
        metodo: 'POST',
        corpo: {
          patientId: utilizador.id,
          slotId,
        },
      });

      setMensagem(res?.message || 'Consulta agendada com sucesso.');
      setSlotId('');
      setHorarios((prev) =>
        prev.filter((s) => String(s.id ?? s) !== String(slotId))
      );
      await recarregarConsultas();
    } catch (err) {
      setErroForm(
        err?.dados?.error || err?.message || 'Não foi possível agendar a consulta.'
      );
    } finally {
      setAEnviar(false);
    }
  }

  async function handleCancelar(id) {
    setErroLista('');
    setMensagem('');
    setACancelarId(id);

    try {
      const resposta = await pedido(`/appointments/${id}/cancel`, {
        metodo: 'PATCH',
        corpo: { reason: 'Cancelado pelo utilizador' },
      });

      const atualizada = resposta?.appointment;
      setConsultas((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, ...(atualizada || { status: 'CANCELLED' }) }
            : item
        )
      );
      setMensagem(resposta?.message || 'Consulta cancelada com sucesso.');
    } catch (err) {
      setErroLista(
        err?.dados?.error ||
          err?.message ||
          'Não foi possível cancelar a consulta.'
      );
    } finally {
      setACancelarId(null);
    }
  }

  return (
    <div className="auth-page">
      <AppHeader />

      <main className="workspace-main">
        <div className="workspace-header">
          <div>
            <h1 className="auth-title" style={{ marginBottom: '0.2rem' }}>
              Agenda e consultas
            </h1>
            <p className="auth-subtitle" style={{ margin: 0 }}>
              Olá, {utilizador?.name}
            </p>
          </div>
        </div>

        {mensagem && (
          <p className="auth-status" role="status" aria-live="polite">
            {mensagem}
          </p>
        )}

        <div
          className={`workspace-grid ${
            podeAgendar ? '' : 'workspace-grid--single'
          }`}
        >
          {podeAgendar && (
            <section className="workspace-card" aria-labelledby="agendar-titulo">
              <h2 id="agendar-titulo" className="workspace-card-title">
                Agendar consulta
              </h2>
              <p className="auth-subtitle">
                Escolha o médico e um horário disponível.
              </p>

              <form className="auth-form" onSubmit={handleAgendar} noValidate>
                {especialidades.length > 0 && (
                  <div className="auth-field">
                    <label htmlFor="especialidade" className="auth-label">
                      Especialidade
                    </label>
                    <select
                      id="especialidade"
                      className="auth-input"
                      value={especialidadeId}
                      onChange={(e) => {
                        setEspecialidadeId(e.target.value);
                        setMedicoId('');
                        setHorarios([]);
                        setSlotId('');
                      }}
                    >
                      <option value="">Todas as especialidades</option>
                      {especialidades.map((esp) => {
                        const id = esp.id ?? esp.name;
                        const nome = esp.name ?? esp.title ?? id;
                        return (
                          <option key={id} value={id}>
                            {nome}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                )}

                <div className="auth-field">
                  <label htmlFor="medico" className="auth-label">
                    Médico
                  </label>
                  <select
                    id="medico"
                    className="auth-input"
                    value={medicoId}
                    onChange={(e) => {
                      setMedicoId(e.target.value);
                      setHorarios([]);
                      setSlotId('');
                    }}
                  >
                    <option value="">Selecione um médico</option>
                    {medicosFiltrados.map((medico) => (
                      <option key={medico.id} value={medico.id}>
                        {medico.name}
                        {medico.specialty?.name
                          ? ` — ${medico.specialty.name}`
                          : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="auth-field">
                  <label htmlFor="horario" className="auth-label">
                    Horário disponível
                  </label>
                  <select
                    id="horario"
                    className="auth-input"
                    value={slotId}
                    disabled={!medicoId || horarios.length === 0}
                    onChange={(e) => setSlotId(e.target.value)}
                  >
                    <option value="">
                      {!medicoId
                        ? 'Selecione um médico primeiro'
                        : horarios.length === 0
                          ? 'Sem horários livres'
                          : 'Escolha um horário'}
                    </option>
                    {horarios.map((slot, idx) => {
                      const id = slot.id ?? slot.dateTime ?? idx;
                      const rotulo =
                        typeof slot === 'string'
                          ? slot
                          : formatarData(
                              slot.startTime || slot.dateTime || slot.date
                            );
                      return (
                        <option key={id} value={id}>
                          {rotulo}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {erroForm && (
                  <p className="auth-field-error" role="alert">
                    {erroForm}
                  </p>
                )}

                <button
                  type="submit"
                  className="auth-submit-btn"
                  disabled={aEnviar || !slotId}
                >
                  {aEnviar ? 'A agendar...' : 'Confirmar agendamento'}
                </button>
              </form>
            </section>
          )}

          <section className="workspace-card" aria-labelledby="agenda-titulo">
            <h2 id="agenda-titulo" className="workspace-card-title">
              Agenda de consultas
            </h2>
            <p className="auth-subtitle">
              {utilizador?.role === 'ADMIN'
                ? 'Todas as marcações do sistema.'
                : 'As suas marcações atuais.'}
            </p>

            {erroLista && (
              <p className="auth-field-error" role="alert">
                {erroLista}
              </p>
            )}

            {aCarregarConsultas ? (
              <p className="auth-status" role="status" aria-live="polite">
                A carregar agenda...
              </p>
            ) : erroLista ? null : consultas.length === 0 ? (
              <p className="auth-subtitle">
                Ainda não existem consultas agendadas.
              </p>
            ) : (
              <ul className="consultas-lista">
                {consultas.map((consulta) => {
                  const doctorId = consulta.slot?.doctorId || consulta.doctorId;
                  const medicoCatalogo = doctorId
                    ? mapaMedicos.get(String(doctorId))
                    : null;
                  const medicoNome =
                    consulta.slot?.doctor?.name ||
                    consulta.doctor?.name ||
                    medicoCatalogo?.name ||
                    'Médico';
                  const especialidadeNome =
                    consulta.slot?.doctor?.specialty?.name ||
                    medicoCatalogo?.specialty?.name ||
                    '';
                  const pacienteNome =
                    consulta.patient?.name || consulta.patientName || '';
                  const estadoInfo = rotuloEstado(consulta.status);
                  const emCancelamento = aCancelarId === consulta.id;
                  const dataConsulta =
                    consulta.slot?.startTime ||
                    consulta.dateTime ||
                    consulta.startTime ||
                    consulta.date;

                  return (
                    <li key={consulta.id} className="consulta-item">
                      <div className="consulta-meta">
                        <strong>{formatarData(dataConsulta)}</strong>
                        <span className="auth-subtitle" style={{ margin: 0 }}>
                          {medicoNome}
                          {especialidadeNome ? ` · ${especialidadeNome}` : ''}
                          {utilizador?.role === 'ADMIN' && pacienteNome
                            ? ` · Paciente: ${pacienteNome}`
                            : ''}
                        </span>
                        <div>
                          <span
                            className={`consulta-status ${
                              estadoInfo.cancelada
                                ? 'consulta-status--cancelada'
                                : ''
                            }`}
                          >
                            {estadoInfo.texto}
                          </span>
                        </div>
                      </div>

                      {!estadoInfo.cancelada && (
                        <button
                          type="button"
                          className="app-logout-btn"
                          disabled={emCancelamento}
                          onClick={() => handleCancelar(consulta.id)}
                        >
                          {emCancelamento ? 'A cancelar...' : 'Cancelar'}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}