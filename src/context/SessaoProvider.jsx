import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  definirAoExpirar,
  guardarToken,
  obterToken,
} from '../services/api';
import { loginApi } from '../services/authApi';
import { SessaoContext } from './SessaoContext';

const CHAVE_USER = 'healthconnect.user';

function lerUser() {
  try {
    const bruto = localStorage.getItem(CHAVE_USER);
    return bruto ? JSON.parse(bruto) : null;
  } catch {
    return null;
  }
}

function guardarUser(user) {
  try {
    if (user) localStorage.setItem(CHAVE_USER, JSON.stringify(user));
    else localStorage.removeItem(CHAVE_USER);
  } catch {
    // Ignora falhas de storage
  }
}

export function SessaoProvider({ children }) {
  const [utilizador, setUtilizador] = useState(lerUser);
  const [token, setToken] = useState(obterToken);
  const [sessaoExpirada, setSessaoExpirada] = useState(false);

  const limparSessao = useCallback((expirada = false) => {
    guardarToken(null);
    guardarUser(null);
    setToken(null);
    setUtilizador(null);
    setSessaoExpirada(expirada);
  }, []);

  useEffect(() => {
    definirAoExpirar(() => limparSessao(true));
    return () => definirAoExpirar(null);
  }, [limparSessao]);

  const entrar = useCallback(async (email, password, signal) => {
    const dados = await loginApi({ email, password }, signal);
    guardarToken(dados.token);
    guardarUser(dados.user);
    setToken(dados.token);
    setUtilizador(dados.user);
    setSessaoExpirada(false);
    return dados.user;
  }, []);

  const sair = useCallback(() => limparSessao(false), [limparSessao]);

  const valor = useMemo(
    () => ({
      utilizador,
      token,
      estaAutenticado: Boolean(token && utilizador),
      sessaoExpirada,
      entrar,
      sair,
    }),
    [utilizador, token, sessaoExpirada, entrar, sair]
  );

  return (
    <SessaoContext.Provider value={valor}>
      {children}
    </SessaoContext.Provider>
  );
}