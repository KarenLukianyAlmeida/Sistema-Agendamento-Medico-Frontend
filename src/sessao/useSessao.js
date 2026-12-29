import { useContext } from 'react';
import { SessaoContext } from './contexto';

export function useSessao() {
  const contexto = useContext(SessaoContext);

  if (!contexto) {
    throw new Error('useSessao tem de ser usado dentro do SessaoProvider');
  }

  return contexto;
}