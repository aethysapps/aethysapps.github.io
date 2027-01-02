// Optional account: signs in through Google's page and keeps the reader's data joined between devices.
// Empty = no account anywhere in the app. Tests replace this address.
import { paraConta, juntar } from './dados.js';
export const SERVIDOR = 'https://aethys-leitura.aethys.workers.dev';
export const ligada = !!SERVIDOR && !!globalThis.crypto?.subtle;
const K = 'bookpaw-conta', KP = 'bookpaw-pedido', guardar = (k, v) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch { /* full */ } }, abrir = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
export let conta = abrir(K) || {}; // { sessao, id, nome, rev, sujo, em, dono }
const muda = (x) => { conta = { ...conta, ...x }; guardar(K, conta); };
export const dentro = () => ligada && !!conta.sessao;
export class Falha extends Error { constructor(c, s) { super(c); this.status = s; } }

export async function pede(m, rota, corpo, sessao = conta.sessao) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 25000);
  try {
    const r = await fetch(SERVIDOR + rota, { method: m, signal: c.signal, cache: 'no-store', credentials: 'omit', headers: { ...(corpo ? { 'content-type': 'application/json' } : {}), ...(sessao ? { authorization: 'Bearer ' + sessao } : {}) }, body: corpo && JSON.stringify(corpo) });
    const x = await r.json().catch(() => ({})); if (!r.ok) throw new Falha(x.erro || 'servidor', r.status); return x;
  } catch (e) { throw e instanceof Falha ? e : new Falha('rede', 0); } finally { clearTimeout(t); }
}
/** Google's address for the button. Asked for before the tap: the phone only opens links touched by the person. */
export async function preparar() {
  const segredo = hex(crypto.getRandomValues(new Uint8Array(32))), desafio = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(segredo)));
  const { url } = await pede('POST', '/conta/pedido', { desafio, volta: window.Casca?.entrada ? 'app' : 'web' }, ''); guardar(KP, { segredo }); return url;
}
/** What came back with the person, or null. */
export function chegada() {
  const t = window.Casca?.entrada?.() || (/^#entrar/.test(location.hash) ? location.hash.slice(1) : ''); if (!t) return null;
  if (location.hash) history.replaceState(null, '', location.pathname + location.search); return new URLSearchParams(t);
}
export async function trocar(codigo) { const p = abrir(KP); if (!p) throw new Falha('aparelho', 0); const r = await pede('POST', '/conta/entrar', { codigo, segredo: p.segredo }, ''); guardar(KP); return r; }
export const deOutro = (r) => !!conta.dono && conta.dono !== r.conta.id;
export const assumir = (r) => muda({ sessao: r.sessao, id: r.conta.id, dono: r.conta.id, nome: r.conta.nome, rev: 0, sujo: true, nova: true, em: 0 });
export const largar = (r) => pede('POST', '/conta/sair', null, r.sessao).catch(() => {});
const fora = () => muda({ sessao: '', id: '', nome: '', rev: 0, nova: false });
export const vencida = fora;
export async function sair() { const s = conta.sessao; fora(); await pede('POST', '/conta/sair', null, s).catch(() => {}); }
export async function excluir() { await pede('DELETE', '/conta'); fora(); muda({ dono: '' }); }
export const esquecer = () => { conta = {}; guardar(K); };

let rodando = null, outra = false, espera = 0, app = null;
/** app: { dados(), aplicar(d), pode(), saiu(), mudou() } */
export const ligar = (a) => { app = a; };
export function sujar() { if (!dentro()) return; if (!conta.sujo) muda({ sujo: true }); clearTimeout(espera); espera = setTimeout(() => sincronizar().catch(() => {}), 4000); }
export function sincronizar() { if (!dentro()) return Promise.resolve(); if (rodando) { outra = true; return rodando; } clearTimeout(espera); return rodando = volta().finally(() => { rodando = null; app.mudou(); if (outra) { outra = false; sincronizar().catch(() => {}); } }); }
async function volta() {
  const s = conta.sessao, ainda = () => conta.sessao === s; // signed out in the meantime: drop everything
  try {
    for (let i = 0; i < 5; i++) {
      const r = await pede('GET', '/dados?rev=' + (conta.rev || 0)); if (!ainda()) return;
      if (!app.pode()) { clearTimeout(espera); espera = setTimeout(() => sincronizar().catch(() => {}), 4000); return; } // in the middle of decorating
      if (!r.igual && r.dados) app.aplicar(juntar(app.dados(), r.dados, conta.nova)); muda({ rev: r.rev, nova: false });
      if (!conta.sujo) { muda({ em: Date.now() }); return; }
      muda({ sujo: false });
      try { const p = await pede('PUT', '/dados', { rev: conta.rev, dados: paraConta(app.dados()) }); if (ainda()) muda({ rev: p.rev, em: Date.now() }); return; } catch (e) { if (ainda()) muda({ sujo: true }); if (e.status !== 409) throw e; }
    }
    throw new Falha('mudou', 409);
  } catch (e) { if (e.status === 401 && ainda()) { fora(); app.saiu(); } throw e; }
}
