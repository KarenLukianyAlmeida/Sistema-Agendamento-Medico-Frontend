import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  definirAoExpirar,
  guardarToken,
  obterToken,
  pedido,
} from '../services/api';
import { SessaoContext } from './contexto';

const CHAVE_UTILIZADOR = 'healthconnect.user';

function lerUtilizador() {
  try {
    const bruto = localStorage.getItem(CHAVE_UTILIZADOR);
    return bruto ? JSON.parse(bruto) : null;
  } catch {
    return null;
  }
}

function guardarUtilizador(utilizador) {
  try {
    if (utilizador) {
      localStorage.setItem(CHAVE_UTILIZADOR, JSON.stringify(utilizador));
    } else {
      localStorage.removeItem(CHAVE_UTILIZADOR);
    }
  } catch {
    // Ignora falhas de armazenamento em modo restrito
  }
}

export function SessaoProvider({ children }) {
  const [utilizador, setUtilizador] = useState(lerUtilizador);
  const [token, setToken] = useState(obterToken);
  const [aVerificar, setAVerificar] = useState(() => obterToken() !== null);
  const [sessaoExpirada, setSessaoExpirada] = useState(false);

  const limparSessao = useCallback((expirada = false) => {
    guardarToken(null);
    guardarUtilizador(null);
    setToken(null);
    setUtilizador(null);
    setSessaoExpirada(expirada);
  }, []);

  useEffect(() => {
    definirAoExpirar(() => {
      limparSessao(true);
    });

    return () => {
      definirAoExpirar(null);
    };
  }, [limparSessao]);

  useEffect(() => {
    if (!obterToken()) return;

    const controlador = new AbortController();

    pedido('/users/me', { sinal: controlador.signal })
      .then((perfil) => {
        const dadosPerfil = perfil?.user ?? perfil;
        if (dadosPerfil) {
          guardarUtilizador(dadosPerfil);
          setUtilizador(dadosPerfil);
        }
      })
      .catch((erro) => {
        if (erro.name !== 'AbortError' && erro.status === 401) {
          limparSessao(true);
        }
      })
      .finally(() => {
        if (!controlador.signal.aborted) {
          setAVerificar(false);
        }
      });

    return () => controlador.abort();
  }, [limparSessao]);

  const entrar = useCallback(async (email, password) => {
    const resultado = await pedido('/auth/login', {
      metodo: 'POST',
      corpo: { email, password },
    });

    guardarToken(resultado.token);
    guardarUtilizador(resultado.user);
    setToken(resultado.token);
    setUtilizador(resultado.user);
    setSessaoExpirada(false);

    return resultado.user;
  }, []);

  const sair = useCallback(() => {
    limparSessao(false);
  }, [limparSessao]);

  const valor = useMemo(
    () => ({
      utilizador,
      token,
      aVerificar,
      estaAutenticado: Boolean(token && utilizador),
      sessaoExpirada,
      entrar,
      sair,
    }),
    [utilizador, token, aVerificar, sessaoExpirada, entrar, sair]
  );

  return (
    <SessaoContext.Provider value={valor}>
      {children}
    </SessaoContext.Provider>
  );
}