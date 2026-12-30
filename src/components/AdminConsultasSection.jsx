import { useEffect, useMemo, useState } from 'react';
import {
  agendarConsultaAdminApi,
  buscarSlotsMedico,
  formatarDataAdmin,
  normalizarLista,
  obterDataConsultaAdmin,
  toInputDate,
} from '../services/adminApi';

export default function AdminConsultasSection({
  consultas,
  medicos,
  pacientes,
  onAtualizar,
  onPedirCancelar,
  onAviso,
  onErro,
}) {
  // Filtros
  const [medicoFiltro, setMedicoFiltro] = useState('');
  const [pacienteNome, setPacienteNome] = useState('');
  const [dataFiltro, setDataFiltro] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState('ALL');

  // Agendamento pelo admin
  const [patientId, setPatientId] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [slotsLivres, setSlotsLivres] = useState([]);
  const [slotId, setSlotId] = useState('');
  const [aAgendar, setAAgendar] = useState(false);

  useEffect(() => {
    if (!doctorId) return;
    const ctrl = new AbortController();

    buscarSlotsMedico(doctorId, ctrl.signal)
      .then((res) => {
        if (ctrl.signal.aborted) return;
        const lista = normalizarLista(res, ['slots', 'availability', 'data']);
        setSlotsLivres(lista.filter((s) => !s?.isBooked));
      })
      .catch(() => setSlotsLivres([]));

    return () => ctrl.abort();
  }, [doctorId]);

  const temFiltrosAtivos = Boolean(
  medicoFiltro || pacienteNome.trim() || dataFiltro || estadoFiltro !== 'ALL'
);

function limparFiltros() {
  setMedicoFiltro('');
  setPacienteNome('');
  setDataFiltro('');
  setEstadoFiltro('ALL');
}

  const consultasFiltradas = useMemo(() => {
    const termoPaciente = pacienteNome.trim().toLowerCase();

    return consultas.filter((c) => {
      const statusAtual = String(c.status || 'SCHEDULED').toUpperCase();
      if (estadoFiltro !== 'ALL' && statusAtual !== estadoFiltro) return false;

      if (medicoFiltro) {
        const idConsultaMedico =
          c.slot?.doctorId || c.slot?.doctor?.id || c.doctorId || '';
        if (String(idConsultaMedico) !== String(medicoFiltro)) return false;
      }

      if (termoPaciente) {
        const nomePac = (c.patient?.name || '').toLowerCase();
        if (!nomePac.includes(termoPaciente)) return false;
      }

      if (dataFiltro) {
        const diaConsulta = toInputDate(obterDataConsultaAdmin(c));
        if (diaConsulta !== dataFiltro) return false;
      }

      return true;
    });
  }, [consultas, medicoFiltro, pacienteNome, dataFiltro, estadoFiltro]);

  async function handleAgendar(e) {
    e.preventDefault();
    if (!patientId || !slotId) {
      onErro?.('Selecione um paciente, um médico e um horário livre.');
      return;
    }

    setAAgendar(true);
    try {
      const res = await agendarConsultaAdminApi({ patientId, slotId });
      setSlotId('');
      setSlotsLivres((prev) => prev.filter((s) => s.id !== slotId));
      onAviso?.(res?.message || 'Consulta agendada com sucesso.');
      await onAtualizar?.();
    } catch (err) {
      onErro?.(err?.dados?.error || err?.message || 'Erro ao agendar consulta.');
    } finally {
      setAAgendar(false);
    }
  }

  return (
    <div className="workspace-grid">
      {/* Agendar consulta */}
      <section className="workspace-card" aria-labelledby="admin-agendar-titulo">
        <h2 id="admin-agendar-titulo" className="workspace-card-title">
          Agendar consulta
        </h2>
        <p className="auth-subtitle">
          Marque uma consulta num slot livre do médico.
        </p>

        <form className="auth-form" onSubmit={handleAgendar} noValidate>
          <div className="auth-field">
            <label htmlFor="admin-pac" className="auth-label">Paciente</label>
            <select
              id="admin-pac"
              className="auth-input"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
            >
              <option value="">Selecione um paciente</option>
              {pacientes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.email})
                </option>
              ))}
            </select>
          </div>

          <div className="auth-field">
            <label htmlFor="admin-med-agendar" className="auth-label">Médico</label>
            <select
              id="admin-med-agendar"
              className="auth-input"
              value={doctorId}
              onChange={(e) => {
                setDoctorId(e.target.value);
                setSlotsLivres([]);
                setSlotId('');
              }}
            >
              <option value="">Selecione um médico</option>
              {medicos.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.user?.name || m.name}
                </option>
              ))}
            </select>
          </div>

          <div className="auth-field">
            <label htmlFor="admin-slot" className="auth-label">Horário livre</label>
            <select
              id="admin-slot"
              className="auth-input"
              value={slotId}
              disabled={!doctorId || slotsLivres.length === 0}
              onChange={(e) => setSlotId(e.target.value)}
            >
              <option value="">
                {!doctorId
                  ? 'Escolha um médico primeiro'
                  : slotsLivres.length
                    ? 'Escolha um slot'
                    : 'Sem slots livres'}
              </option>
              {slotsLivres.map((s) => (
                <option key={s.id} value={s.id}>
                  {formatarDataAdmin(s.dateTime)}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={aAgendar || !slotId || !patientId}
          >
            {aAgendar ? 'A agendar...' : 'Confirmar agendamento'}
          </button>
        </form>
      </section>

      {/* Lista + filtros */}
      <section className="workspace-card" aria-labelledby="admin-lista-titulo">
        <h2 id="admin-lista-titulo" className="workspace-card-title">
          Consultas
        </h2>

        <div className="auth-form" style={{ marginBottom: '1rem' }}>
          <div className="auth-field">
            <label htmlFor="filtro-medico" className="auth-label">Médico</label>
            <select
              id="filtro-medico"
              className="auth-input"
              value={medicoFiltro}
              onChange={(e) => setMedicoFiltro(e.target.value)}
            >
              <option value="">Todos os médicos</option>
              {medicos.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.user?.name || m.name}
                </option>
              ))}
            </select>
          </div>

          <div className="auth-field">
            <label htmlFor="filtro-paciente" className="auth-label">
              Nome do paciente
            </label>
            <input
              id="filtro-paciente"
              type="search"
              className="auth-input"
              value={pacienteNome}
              onChange={(e) => setPacienteNome(e.target.value)}
              placeholder="Ex.: Alice..."
            />
          </div>

          <div className="auth-field">
            <label htmlFor="filtro-data" className="auth-label">Data</label>
            <input
              id="filtro-data"
              type="date"
              className="auth-input"
              value={dataFiltro}
              onChange={(e) => setDataFiltro(e.target.value)}
            />
          </div>

          <div className="app-nav">
            {[
              { id: 'ALL', label: 'Todas' },
              { id: 'SCHEDULED', label: 'Agendadas' },
              { id: 'CANCELLED', label: 'Canceladas' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className="app-logout-btn"
                aria-pressed={estadoFiltro === item.id}
                onClick={() => setEstadoFiltro(item.id)}
              >
                {item.label}
              </button>
              ))}
              {temFiltrosAtivos && (
              <button
                type="button"
                className="app-nav-link"
                onClick={limparFiltros}
              >
                Limpar filtros
              </button>
              )}
          </div>
        </div>

        {consultasFiltradas.length === 0 ? (
          <p className="auth-subtitle">Nenhuma consulta corresponde aos filtros.</p>
        ) : (
          <ul className="consultas-lista">
            {consultasFiltradas.map((c) => {
              const cancelada = String(c.status).toUpperCase() === 'CANCELLED';
              const medicoNome = c.slot?.doctor?.user?.name || 'Médico';
              const pacienteNomeDisplay = c.patient?.name || 'Paciente';

              return (
                <li key={c.id} className="consulta-item">
                  <div className="consulta-meta">
                    <strong>{formatarDataAdmin(obterDataConsultaAdmin(c))}</strong>
                    <span className="auth-subtitle" style={{ margin: 0 }}>
                      {medicoNome} · Paciente: {pacienteNomeDisplay}
                    </span>
                    <span
                      className={`consulta-status ${
                        cancelada ? 'consulta-status--cancelada' : ''
                      }`}
                    >
                      {cancelada ? 'Cancelada' : 'Agendada'}
                    </span>
                    {cancelada && c.cancellationReason && (
                      <span className="auth-subtitle" style={{ margin: 0 }}>
                        Motivo: {c.cancellationReason}
                      </span>
                    )}
                  </div>

                  {!cancelada && (
                    <button
                      type="button"
                      className="app-logout-btn"
                      onClick={() => onPedirCancelar?.(c)}
                    >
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
  );
}