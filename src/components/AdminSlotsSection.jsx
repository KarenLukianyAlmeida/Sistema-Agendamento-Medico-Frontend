import { useEffect, useState } from 'react';
import {
  apagarSlotApi,
  atualizarSlotApi,
  buscarSlotsMedico,
  criarSlotApi,
  formatarDataAdmin,
  normalizarLista,
  toInputDateTimeLocal,
} from '../services/adminApi';

export default function AdminSlotsSection({ medicos, onAviso, onErro }) {
  const [doctorId, setDoctorId] = useState('');
  const [slots, setSlots] = useState([]);
  const [novoDateTime, setNovoDateTime] = useState('');
  const [editandoId, setEditandoId] = useState(null);
  const [editDateTime, setEditDateTime] = useState('');
  const [aProcessar, setAProcessar] = useState(false);

  async function carregarSlots(idMedico, signal) {
    if (!idMedico) return;
    try {
      const res = await buscarSlotsMedico(idMedico, signal);
      if (signal?.aborted) return;
      setSlots(normalizarLista(res, ['slots', 'availability', 'data']));
    } catch (err) {
      if (err.name !== 'AbortError') {
        onErro?.(err?.dados?.error || 'Não foi possível carregar os slots.');
      }
    }
  }

  useEffect(() => {
  if (!doctorId) return;
  const ctrl = new AbortController();

  buscarSlotsMedico(doctorId, ctrl.signal)
    .then((res) => {
      if (ctrl.signal.aborted) return;
      setSlots(normalizarLista(res, ['slots', 'availability', 'data']));
    })
    .catch((err) => {
      if (err.name !== 'AbortError') {
        onErro?.(err?.dados?.error || 'Não foi possível carregar os slots.');
      }
    });

  return () => ctrl.abort();
}, [doctorId, onErro]);

  async function handleCriarSlot(e) {
    e.preventDefault();
    if (!doctorId || !novoDateTime) {
      onErro?.('Selecione um médico e informe a data/hora do slot.');
      return;
    }

    setAProcessar(true);
    try {
      await criarSlotApi({
        doctorId,
        dateTime: new Date(novoDateTime).toISOString(),
      });
      setNovoDateTime('');
      onAviso?.('Horário criado com sucesso.');
      await carregarSlots(doctorId);
    } catch (err) {
      onErro?.(err?.dados?.error || err?.message || 'Erro ao criar slot.');
    } finally {
      setAProcessar(false);
    }
  }

  async function handleSalvarEdicao(id) {
    if (!editDateTime) return;
    setAProcessar(true);
    try {
      await atualizarSlotApi(id, new Date(editDateTime).toISOString());
      setEditandoId(null);
      setEditDateTime('');
      onAviso?.('Horário atualizado com sucesso.');
      await carregarSlots(doctorId);
    } catch (err) {
      onErro?.(err?.dados?.error || err?.message || 'Erro ao atualizar slot.');
    } finally {
      setAProcessar(false);
    }
  }

  async function handleApagar(id) {
    setAProcessar(true);
    try {
      await apagarSlotApi(id);
      onAviso?.('Horário eliminado.');
      await carregarSlots(doctorId);
    } catch (err) {
      onErro?.(err?.dados?.error || err?.message || 'Erro ao eliminar slot.');
    } finally {
      setAProcessar(false);
    }
  }

  return (
    <div className="workspace-grid">
      <section className="workspace-card" aria-labelledby="slots-form-titulo">
        <h2 id="slots-form-titulo" className="workspace-card-title">
          Criar espaço na agenda
        </h2>

        <form className="auth-form" onSubmit={handleCriarSlot} noValidate>
          <div className="auth-field">
            <label htmlFor="slot-medico" className="auth-label">Médico</label>
            <select
              id="slot-medico"
              className="auth-input"
              value={doctorId}
              onChange={(e) => {
                setDoctorId(e.target.value);
                setSlots([]);
                setEditandoId(null);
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
            <label htmlFor="slot-datetime" className="auth-label">Data e hora</label>
            <input
              id="slot-datetime"
              type="datetime-local"
              className="auth-input"
              value={novoDateTime}
              onChange={(e) => setNovoDateTime(e.target.value)}
              disabled={!doctorId || aProcessar}
            />
          </div>

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={!doctorId || !novoDateTime || aProcessar}
          >
            {aProcessar ? 'A guardar...' : 'Adicionar slot'}
          </button>
        </form>
      </section>

      <section className="workspace-card" aria-labelledby="slots-lista-titulo">
        <h2 id="slots-lista-titulo" className="workspace-card-title">
          Slots do médico
        </h2>

        {!doctorId ? (
          <p className="auth-subtitle">Escolha um médico para gerir os horários.</p>
        ) : slots.length === 0 ? (
          <p className="auth-subtitle">Nenhum slot registado para este médico.</p>
        ) : (
          <ul className="consultas-lista">
            {slots.map((s) => {
              const emEdicao = editandoId === s.id;
              return (
                <li key={s.id} className="consulta-item">
                  <div className="consulta-meta">
                    {emEdicao ? (
                      <input
                        type="datetime-local"
                        className="auth-input"
                        value={editDateTime}
                        onChange={(e) => setEditDateTime(e.target.value)}
                        disabled={aProcessar}
                      />
                    ) : (
                      <strong>{formatarDataAdmin(s.dateTime)}</strong>
                    )}
                    <span
                      className={`consulta-status ${
                        s.isBooked ? 'consulta-status--cancelada' : ''
                      }`}
                    >
                      {s.isBooked ? 'Ocupado' : 'Livre'}
                    </span>
                  </div>

                  {!s.isBooked && (
                    <div className="app-nav">
                      {emEdicao ? (
                        <>
                          <button
                            type="button"
                            className="app-logout-btn"
                            disabled={aProcessar}
                            onClick={() => handleSalvarEdicao(s.id)}
                          >
                            Guardar
                          </button>
                          <button
                            type="button"
                            className="app-logout-btn"
                            disabled={aProcessar}
                            onClick={() => setEditandoId(null)}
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
                            onClick={() => {
                              setEditandoId(s.id);
                              setEditDateTime(toInputDateTimeLocal(s.dateTime));
                            }}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="app-logout-btn"
                            disabled={aProcessar}
                            onClick={() => handleApagar(s.id)}
                          >
                            Apagar
                          </button>
                        </>
                      )}
                    </div>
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