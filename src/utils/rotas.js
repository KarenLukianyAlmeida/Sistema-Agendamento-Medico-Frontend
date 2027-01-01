export function rotaInicialPorRole(role) {
  if (role === 'ADMIN') return '/admin';
  if (role === 'DOCTOR') return '/medico';
  return '/minhas-consultas';
}