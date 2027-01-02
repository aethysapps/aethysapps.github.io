const versaoValida = v => typeof v === 'string' && /^\d+\.\d+\.\d+$/.test(v);
const play = 'https://play.google.com/store/apps/details?id=app.aethys.bookpaw';

export function instalada() {
  if (window.BookpawPlay) {
    try { const v = window.BookpawPlay.instalada(); if (versaoValida(v)) return v; } catch {}
  }
  return document.querySelector('meta[name="bookpaw-versao"]').content;
}

export function bloco(conta = false) {
  return `<div class="atualizacao">
    <p>Bookpaw · Versão ${instalada()}</p>
    <div class="sub" role="status" aria-live="polite">
      ${conta ? '<p id="resultadoConta"></p>' : ''}
      <p id="resultadoVersao"></p>
    </div>
    <button class="b largo ${conta ? 'acao' : ''}" data-a="sincroniza">${conta ? 'Atualizar agora' : 'Verificar atualização'}</button>
    <div id="novaVersao"></div>
  </div>`;
}

let sequencia = 0;
const consultas = new Map();
window.retornoPlay = (id, resposta) => consultas.get(id)?.(resposta);
function consultarPlay() {
  return new Promise(resolve => {
    const id = ++sequencia;
    const fim = estado => { clearTimeout(prazo); consultas.delete(id); resolve({ estado }); };
    const prazo = setTimeout(() => fim('falha'), 15000);
    consultas.set(id, fim);
    try { window.BookpawPlay.consultar(id); } catch { fim('falha'); }
  });
}

function maisNova(a, b) {
  const valores = b.split('.').map(Number);
  for (const [i,n] of a.split('.').map(Number).entries()) if (n !== valores[i]) return n > valores[i];
  return false;
}
async function conferirCache(v) {
  const sw = navigator.serviceWorker;
  if (!sw?.controller) return;
  const registro = await sw.getRegistration();
  if (!registro) throw Error();
  await Promise.race([registro.update(), new Promise((_, reject) => setTimeout(reject, 15000))]);
  // Só reabrir depois de o novo cache estar pronto e controlar esta página.
  await new Promise((resolve, reject) => {
    const portas = [];
    const fim = ok => {
      clearTimeout(prazo);
      sw.removeEventListener('controllerchange', perguntar);
      for (const p of portas) p.close();
      ok ? resolve() : reject(Error());
    };
    const perguntar = () => {
      const c = new MessageChannel();
      portas.push(c.port1);
      c.port1.onmessage = e => {
        c.port1.close();
        if (e.data === v) fim(true);
      };
      sw.controller?.postMessage('bookpaw-versao', [c.port2]);
    };
    const prazo = setTimeout(() => fim(false), 20000);
    sw.addEventListener('controllerchange', perguntar);
    perguntar();
  });
}

export async function consultar() {
  if (!navigator.onLine) return { estado: 'offline' };
  if (window.Casca || window.BookpawPlay) return consultarPlay();
  const c = new AbortController(), prazo = setTimeout(() => c.abort(), 12000);
  try {
    const r = await fetch('./index.html?conferir-versao=' + Date.now(), { cache: 'no-store', signal: c.signal });
    if (!r.ok) throw Error();
    const html = await r.text();
    const v = html.match(/<meta name="bookpaw-versao" content="([\d.]+)"/)?.[1];
    if (!versaoValida(v)) throw Error();
    if (v === instalada()) return { estado: 'atual' };
    if (!maisNova(v, instalada())) return { estado: 'falha' };
    try { await conferirCache(v); } catch { return { estado: 'pendente', versao: v }; }
    return { estado: 'disponivel', versao: v };
  } catch { return { estado: 'falha' }; }
  finally { clearTimeout(prazo); }
}

export async function verificar(botao, C) {
  const painel = botao.closest('.atualizacao');
  const conta = painel.querySelector('#resultadoConta'), versao = painel.querySelector('#resultadoVersao');
  const nova = painel.querySelector('#novaVersao'), android = window.Casca || window.BookpawPlay;
  const rotulo = botao.textContent;
  botao.disabled = true;
  botao.textContent = 'Verificando…';
  nova.textContent = '';
  versao.textContent = android ? 'Consultando a Google Play…' : 'Consultando a versão do site…';
  async function dados() {
    if (!conta) return;
    conta.textContent = 'Sincronizando sua conta…';
    try {
      const r = await C.sincronizar(true);
      if (r.estado === 'adiada') conta.textContent = 'Termine de editar a sala para sincronizar.';
      else if (r.estado === 'fora') conta.textContent = 'Entre novamente para sincronizar.';
      else if (C.conta.sujo) conta.textContent = 'Ainda há mudanças por enviar.';
      else conta.textContent = r.enviou ? 'Dados enviados e confirmados pelo servidor.' :
        r.recebeu ? 'Mudanças da conta recebidas neste aparelho.' : 'Conta sincronizada. Nenhuma mudança pendente.';
    } catch (e) {
      conta.textContent = e.status === 401 ? 'Sua sessão terminou. Entre novamente.' :
        e.status === 507 ? 'Sem espaço para salvar os dados da conta.' :
        e.status === 409 ? 'A conta mudou durante o envio. Tente novamente.' :
        'Não foi possível confirmar a sincronização. Tente novamente.';
    }
  }
  async function aplicativo() {
    const { estado, versao: v } = await consultar();
    versao.textContent = ({
      offline: 'Sem conexão para verificar a versão.',
      atual: android ? 'A Google Play não oferece uma versão mais recente para este aparelho.' : 'Você está na versão mais recente do site.',
      disponivel: android ? 'Há uma atualização na Google Play.' : `Versão ${v} pronta para abrir.`,
      andamento: 'Atualização em andamento na Google Play.',
      pendente: `A versão ${v} ainda não está pronta neste aparelho. Verifique de novo em instantes.`,
      falha: android ? 'Não foi possível consultar a Google Play.' : 'Não foi possível verificar a versão do site.'
    })[estado] || 'Não foi possível verificar a versão.';
    if (android && ['disponivel','andamento','falha'].includes(estado)) {
      nova.innerHTML = `<a class="b acao largo" href="${play}">Abrir Google Play</a>`;
    } else if (estado === 'disponivel') {
      nova.innerHTML = '<button class="b acao largo" data-a="reabrirBookpaw">Abrir nova versão</button>';
    }
  }
  try { await Promise.all([dados(), aplicativo()]); }
  finally { botao.disabled = false; botao.textContent = rotulo; }
}
