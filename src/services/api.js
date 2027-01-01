const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const CHAVE_TOKEN = 'healthconnect.token';

let aoExpirar = null;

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
    // Ambiente restrito sem acesso a localStorage
  }
}

export function definirAoExpirar(callback) {
  aoExpirar = callback;
}

export class ErroAPI extends Error {
  constructor(status, dados) {
    const mensagem =
      (dados && (dados.error || dados.message)) || `Erro HTTP ${status}`;
    super(mensagem);
    this.status = status;
    this.dados = dados;
  }
}

// Porta única para fetch: recebe `signal` do AbortController para cancelar pedidos antigos
export async function pedido(caminho, { metodo = 'GET', corpo, signal } = {}) {
  const headers = { Accept: 'application/json' };
  const token = obterToken();

  if (token) headers.Authorization = `Bearer ${token}`;
  if (corpo !== undefined) headers['Content-Type'] = 'application/json';

  const resposta = await fetch(`${API_BASE}${caminho}`, {
    method: metodo,
    headers,
    body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    signal,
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
    if (resposta.status === 401 && token && aoExpirar) aoExpirar();
    throw new ErroAPI(resposta.status, dados);
  }

  return dados;
}