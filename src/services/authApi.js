import { pedido } from './api';

// Contrato confirmado no Postman: { message, user: { id, name, email, role }, token }
export function loginApi({ email, password }, signal) {
  return pedido('/auth/login', {
    metodo: 'POST',
    corpo: { email, password },
    signal,
  });
}