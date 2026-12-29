const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const CHAVE_TOKEN = 'healthconnect.token';

let aoExpirarCallback = null;

export function obterToken() {
  try {
    return localStorage.getItem(CHAVE_TOKEN);
  } catch {
    return null;
  }
}

export function guardarToken(token) {
  try {
    if (token) localStorage.setItem(CHAVE_TOKEN, token);
    else localStorage.removeItem(CHAVE_TOKEN);
  } catch {
    // Ignora falhas de armazenamento em modo restrito
  }
}

export function definirAoExpirar(fn) {
  aoExpirarCallback = fn;
}

export class ErroAPI extends Error {
  constructor(status, dados) {
    super(dados?.error || dados?.message || `Erro HTTP ${status}`);
    this.status = status;
    this.dados = dados;
  }
}

export async function pedido(caminho, opcoes = {}) {
  const cabecalhos = { Accept: 'application/json' };
  const token = obterToken();

  if (token) {
    cabecalhos.Authorization = `Bearer ${token}`;
  }

  if (opcoes.corpo !== undefined) {
    cabecalhos['Content-Type'] = 'application/json';
  }

  const resposta = await fetch(API + caminho, {
    method: opcoes.metodo || 'GET',
    headers: cabecalhos,
    body: opcoes.corpo !== undefined ? JSON.stringify(opcoes.corpo) : undefined,
    signal: opcoes.sinal,
  });

  const texto = resposta.status === 204 ? '' : await resposta.text();
  let dados = null;

  if (texto) {
    try {
      dados = JSON.parse(texto);
    } catch {
      dados = { message: texto };
    }
  }

  if (!resposta.ok) {
    if (resposta.status === 401 && token && aoExpirarCallback) {
      aoExpirarCallback();
    }
    throw new ErroAPI(resposta.status, dados);
  }

  return dados;
}