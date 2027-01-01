import { useContext } from 'react';
import { SessaoContext } from './SessaoContext';

export function useSessao() {
  const ctx = useContext(SessaoContext);
  if (!ctx) {
    throw new Error('useSessao deve ser usado dentro de SessaoProvider');
  }
  return ctx;
}