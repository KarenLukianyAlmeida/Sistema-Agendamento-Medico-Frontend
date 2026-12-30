import { pedido } from './api';

export function normalizarLista(dados, chaves = []) {
  if (Array.isArray(dados)) return dados;
  for (const chave of chaves) {
    if (Array.isArray(dados?.[chave])) return dados[chave];
  }
  return [];
}

export function obterDataConsultaAdmin(consulta) {
  return consulta?.slot?.dateTime || consulta?.dateTime || null;
}

export function formatarDataAdmin(valor) {
  if (!valor) return 'Horário a confirmar';
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return 'Horário a confirmar';
  return data.toLocaleString('pt-PT', { dateStyle: 'short', timeStyle: 'short' });
}

export function toInputDate(valor) {
  if (!valor) return '';
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return '';
  return data.toISOString().slice(0, 10);
}

export function toInputDateTimeLocal(valor) {
  if (!valor) return '';
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return '';
  const offsetMs = data.getTimezoneOffset() * 60000;
  return new Date(data.getTime() - offsetMs).toISOString().slice(0, 16);
}

export function buscarCatalogoAdmin(signal) {
  return Promise.allSettled([
    pedido('/appointments', { sinal: signal }),
    pedido('/users', { sinal: signal }),
    pedido('/doctors', { sinal: signal }),
    pedido('/specialties', { sinal: signal }),
  ]);
}

export function buscarSlotsMedico(doctorId, signal) {
  return pedido(`/availabilities/doctor/${doctorId}`, { signal });
}

export function criarSlotApi({ doctorId, dateTime }) {
  return pedido('/availabilities', {
    metodo: 'POST',
    corpo: { doctorId, dateTime },
  });
}

export function atualizarSlotApi(id, dateTime) {
  return pedido(`/availabilities/${id}`, {
    metodo: 'PUT',
    corpo: { dateTime },
  });
}

export function apagarSlotApi(id) {
  return pedido(`/availabilities/${id}`, {
    metodo: 'DELETE',
  });
}

export function agendarConsultaAdminApi({ patientId, slotId }) {
  return pedido('/appointments', {
    metodo: 'POST',
    corpo: { patientId, slotId },
  });
}

export function cancelarConsultaAdminApi(id, reason) {
  return pedido(`/appointments/${id}/cancel`, {
    metodo: 'PATCH',
    corpo: { reason },
  });
}

export function criarUtilizadorAdminApi({ name, email, password, role }) {
  return pedido('/users', {
    metodo: 'POST',
    corpo: { name, email, password, role },
  });
}

export function atualizarUtilizadorAdminApi(id, { name, email }) {
  return pedido(`/users/${id}`, {
    metodo: 'PUT',
    corpo: { name, email },
  });
}

export function apagarUtilizadorAdminApi(id) {
  return pedido(`/users/${id}`, {
    metodo: 'DELETE',
  });
}