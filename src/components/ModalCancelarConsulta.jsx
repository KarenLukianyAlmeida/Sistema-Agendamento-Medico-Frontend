import { useState } from 'react';
import { cancelarConsultaApi, formatarData, obterDataConsulta } from '../services/consultasApi';

export default function ModalCancelarConsulta({ consulta, onFechar, onCancelada }) {
  const [motivo, setMotivo] = useState('');
  const [erro, setErro] = useState('');
  const [aEnviar, setAEnviar] = useState(false);

  if (!consulta) return null;

  async function handleConfirmar(e) {
    e.preventDefault();
    const texto = motivo.trim();
    if (!texto) {
      setErro('Escreva o motivo para confirmar o cancelamento.');
      return;
    }

    setAEnviar(true);
    setErro('');
    try {
      const res = await cancelarConsultaApi(consulta.id, texto);
      onCancelada?.(consulta.id, res?.appointment?.cancellationReason || texto, res?.message);
    } catch (err) {
      setErro(err?.dados?.error || 'Não foi possível cancelar a consulta.');
    } finally {
      setAEnviar(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-cancelar-titulo"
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
      <div className="workspace-card" style={{ width: '100%', maxWidth: 440 }}>
        <h2 id="modal-cancelar-titulo" className="workspace-card-title">Cancelar consulta</h2>
        <p className="auth-subtitle">
          {formatarData(obterDataConsulta(consulta))} com {consulta.slot?.doctor?.user?.name || 'Médico'}.
        </p>

        <form className="auth-form" onSubmit={handleConfirmar}>
          <div className="auth-field">
            <label htmlFor="motivo-cancelamento" className="auth-label">Motivo do cancelamento</label>
            <textarea
              id="motivo-cancelamento"
              className="auth-input"
              style={{ height: 'auto', minHeight: 88, padding: '10px 14px' }}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Ex.: imprevisto no horário..."
              disabled={aEnviar}
            />
          </div>

          {erro && <p className="auth-field-error" role="alert">{erro}</p>}

          <div className="app-nav" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="app-logout-btn" onClick={onFechar} disabled={aEnviar}>
              Voltar
            </button>
            <button
              type="submit"
              className="auth-submit-btn"
              style={{ width: 'auto', padding: '0 18px', marginTop: 0 }}
              disabled={aEnviar}
            >
              {aEnviar ? 'A cancelar...' : 'Confirmar cancelamento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}