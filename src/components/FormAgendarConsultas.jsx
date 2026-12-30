import { useEffect, useMemo, useState } from 'react';
import {
  agendarConsulta,
  buscarCatalogoAgendamento,
  buscarDisponibilidadeMedico,
  formatarData,
  normalizarLista,
} from '../services/consultasApi';

export default function FormAgendarConsulta({ patientId, onSucesso, onErro }) {
  const [especialidades, setEspecialidades] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [especialidadeId, setEspecialidadeId] = useState('');
  const [medicoId, setMedicoId] = useState('');
  const [slots, setSlots] = useState([]);
  const [slotId, setSlotId] = useState('');
  const [aAgendar, setAAgendar] = useState(false);

  useEffect(() => {
    const ctrl = new AbortController();
    buscarCatalogoAgendamento(ctrl.signal).then(([resEsp, resMed]) => {
      if (ctrl.signal.aborted) return;
      if (resEsp.status === 'fulfilled') {
        setEspecialidades(normalizarLista(resEsp.value, ['specialities', 'data']));
        console.log('Especialidades carregadas:', normalizarLista(resEsp.value, ['specialities', 'data']));
      }
      if (resMed.status === 'fulfilled') {
        setMedicos(normalizarLista(resMed.value, ['doctors', 'data']));
      }
    });
    return () => ctrl.abort();
  }, []);

  const medicosFiltrados = useMemo(() => {
    if (!especialidadeId) return medicos;
    return medicos.filter((m) => String(m.specialityId || m.speciality?.id) === String(especialidadeId));
  }, [medicos, especialidadeId]);

  useEffect(() => {
    if (!medicoId) return;
    const ctrl = new AbortController();
    buscarDisponibilidadeMedico(medicoId, ctrl.signal)
      .then((res) => {
        if (ctrl.signal.aborted) return;
        const lista = normalizarLista(res, ['availability', 'slots', 'data']);
        setSlots(lista.filter((s) => !s?.isBooked));
      })
      .catch(() => setSlots([]));
    return () => ctrl.abort();
  }, [medicoId]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!slotId || !patientId) return;

    setAAgendar(true);
    try {
      await agendarConsulta({ patientId, slotId });
      setSlotId('');
      setSlots((prev) => prev.filter((s) => s.id !== slotId));
      onSucesso?.('Consulta agendada com sucesso.');
    } catch (err) {
      onErro?.(err?.dados?.error || 'Não foi possível agendar a consulta.');
    } finally {
      setAAgendar(false);
    }
  }

  return (
    <section className="workspace-card" aria-labelledby="agendar-titulo">
      <h2 id="agendar-titulo" className="workspace-card-title">Marcar consulta</h2>
      <p className="auth-subtitle">Filtre por especialidade e escolha um horário livre.</p>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="auth-field">
          <label htmlFor="especialidade" className="auth-label">Especialidade</label>
          <select
            id="especialidade"
            className="auth-input"
            value={especialidadeId}
            onChange={(e) => {
              setEspecialidadeId(e.target.value);
              setMedicoId('');
              setSlots([]);
              setSlotId('');
            }}
          >
            <option value="">Todas as especialidades</option>
            {especialidades.map((esp) => (
              <option key={esp.id} value={esp.id}>{esp.name}</option>
            ))}
          </select>
        </div>

        <div className="auth-field">
          <label htmlFor="medico" className="auth-label">Médico</label>
          <select
            id="medico"
            className="auth-input"
            value={medicoId}
            onChange={(e) => {
              setMedicoId(e.target.value);
              setSlots([]);
              setSlotId('');
            }}
          >
            <option value="">Selecione um médico</option>
            {medicosFiltrados.map((m) => (
              <option key={m.id} value={m.id}>
                {m.user?.name || m.name}
                {m.speciality?.name ? ` — ${m.speciality.name}` : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="auth-field">
          <label htmlFor="horario" className="auth-label">Horários disponíveis</label>
          <select
            id="horario"
            className="auth-input"
            value={slotId}
            disabled={!medicoId || slots.length === 0}
            onChange={(e) => setSlotId(e.target.value)}
          >
            <option value="">
              {!medicoId ? 'Escolha um médico primeiro' : slots.length ? 'Escolha um horário' : 'Sem horários disponíveis'}
            </option>
            {slots.map((slot) => (
              <option key={slot.id} value={slot.id}>{formatarData(slot.dateTime)}</option>
            ))}
          </select>
        </div>

        <button type="submit" className="auth-submit-btn" disabled={aAgendar || !slotId}>
          {aAgendar ? 'A marcar...' : 'Confirmar marcação'}
        </button>
      </form>
    </section>
  );
}