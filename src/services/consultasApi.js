import { pedido } from './api';

export function normalizarLista(dados, chaves = []) {
  if (Array.isArray(dados)) return dados;
  for (const chave of chaves) {
    if (Array.isArray(dados?.[chave])) return dados[chave];
  }
  return [];
}

export function obterDataConsulta(consulta) {
  return consulta?.slot?.dateTime || consulta?.dateTime || null;
}

export function formatarData(valor) {
  if (!valor) return 'Horário a confirmar';
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return 'Horário a confirmar';
  return data.toLocaleString('pt-PT', { dateStyle: 'short', timeStyle: 'short' });
}

export function listarConsultasPaciente(patientId, signal) {
  return pedido(`/appointments/patient/${patientId}`, { sinal: signal });
}

export function buscarCatalogoAgendamento(signal) {
  return Promise.allSettled([
    pedido('/specialties', { signal }),
    pedido('/doctors', { signal }),
  ]);
}

export function buscarDisponibilidadeMedico(doctorId, signal) {
  return pedido(`/doctors/${doctorId}/availability`, { signal });
}

export function agendarConsulta({ patientId, slotId }) {
  return pedido('/appointments', {
    metodo: 'POST',
    corpo: { patientId, slotId },
  });
}

export function cancelarConsultaApi(id, reason) {
  return pedido(`/appointments/${id}/cancel`, {
    metodo: 'PATCH',
    corpo: { reason },
  });
}