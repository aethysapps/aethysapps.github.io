// Pedidos privados. A sessão identifica a pessoa, sem exigir um apelido público.
const tipos = { ideia: 'Sugestão', livro: 'Livro ou capa', bug: 'Bug' };
const dicas = {
  ideia: 'O que você gostaria de fazer no Bookpaw?',
  livro: 'Qual livro ou edição está faltando? Inclua o autor e, se souber, o ISBN.',
  bug: 'O que você fez, o que aconteceu e o que esperava que acontecesse?'
};
const estados = { novo: 'Recebido', analise: 'Em análise', concluido: 'Concluído' };
const chave = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2,'0')).join('');
const opcoes = (itens, atual) => Object.entries(itens).map(([k,v]) => `<option value="${k}" ${k === atual ? 'selected' : ''}>${v}</option>`).join('');

export function criar({ $, esc, abrir, cab, avisar, C, folha, telaConta }) {
  let rascunho, consulta, enviando = false;
  const atual = (el, sessao) => el.isConnected && folha.open && C.conta.sessao === sessao;
  function falha(e) {
    if (e.status === 401) { C.vencida(); telaConta(); return avisar('Entre novamente para continuar.'); }
    avisar(e.message === 'dia' ? 'Você já enviou 10 mensagens nas últimas 24 horas.' :
      e.status === 429 ? 'Muitas tentativas. Tente novamente em um minuto.' :
      e.status === 403 ? 'Esta conta está suspensa.' :
      e.status === 404 ? 'Esse pedido não está disponível.' :
      e.status === 400 ? 'Confira o tipo e o texto da mensagem.' :
      'Não consegui confirmar. Confira sua conexão e tente de novo.');
  }
  function escrever() {
    if (!C.dentro()) {
      abrir(`${cab('Sugestões e bugs')}<p>Entre para enviar um pedido à equipe ou relatar um problema. Você poderá acompanhar o andamento por aqui.</p>
        <button class="b acao largo" data-a="conta">Entrar com Google</button>`);
      return;
    }
    if (rascunho?.conta !== C.conta.id) rascunho = { conta: C.conta.id, tipo: 'ideia', texto: '', chave: chave() };
    const r = rascunho;
    abrir(`${cab('Sugestões e bugs')}
      <form id="sugestao">
        <label class="campo">Assunto<select name="tipo">${opcoes(tipos, r.tipo)}</select></label>
        <p class="sub">Só você e a equipe têm acesso. Evite incluir dados pessoais.</p>
        <label class="campo">Mensagem<textarea name="texto" rows="4" required maxlength="1500" placeholder="${dicas[r.tipo]}">${esc(r.texto)}</textarea></label>
        <button class="b acao largo" type="submit">Enviar à equipe</button>
      </form>
      <button class="b largo" data-a="meusPedidos">Meus envios</button>`);
    const f = $('#sugestao'), { tipo, texto } = f.elements;
    const salvar = () => {
      if (r.tipo !== tipo.value || r.texto !== texto.value) r.chave = chave();
      r.tipo = tipo.value;
      r.texto = texto.value;
      texto.placeholder = dicas[r.tipo];
    };
    f.oninput = f.onchange = salvar;
    const alinhar = () => {
      if (document.activeElement === texto) f.querySelector('button').scrollIntoView({ block: 'nearest' });
    };
    texto.onfocus = () => {
      const tamanho = new ResizeObserver(alinhar);
      tamanho.observe(folha);
      texto.onblur = () => tamanho.disconnect();
      setTimeout(alinhar, 300);
    };
  }
  async function enviar(f) {
    if (enviando || !rascunho || rascunho.conta !== C.conta.id) return;
    if (!f.elements.texto.value.trim()) { f.elements.texto.focus(); return avisar('Escreva uma mensagem.'); }
    f.oninput();
    const sessao = C.conta.sessao, { tipo, texto, chave } = rascunho;
    enviando = true;
    for (const el of f.elements) el.disabled = true;
    try {
      await C.pede('POST', '/sugestoes', { tipo, texto, chave });
      if (rascunho?.chave === chave) rascunho = null;
      if (atual(f, sessao)) { listar(false); avisar('Mensagem enviada à equipe.'); }
    } catch (e) { if (atual(f, sessao)) falha(e); }
    finally { enviando = false; for (const el of f.elements) el.disabled = false; }
  }
  function listar(equipe) {
    consulta = { equipe, tipo: '', estado: '', de: 0 };
    abrir(`${cab(equipe ? 'Pedidos recebidos' : 'Meus envios')}
      ${equipe ? `<div class="filtros-pedidos">
        <label class="campo">Assunto<select id="tipo-pedido"><option value="">Todos</option>${opcoes(tipos)}</select></label>
        <label class="campo">Situação<select id="estado-pedido"><option value="">Todas</option>${opcoes(estados)}</select></label>
      </div>` : '<button class="b largo" data-a="sugestoes">Escrever à equipe</button>'}
      <div id="pedidos" aria-live="polite"></div>`);
    if (equipe) {
      $('#tipo-pedido').onchange = e => { consulta.tipo = e.target.value; carregar(0); };
      $('#estado-pedido').onchange = e => { consulta.estado = e.target.value; carregar(0); };
    }
    carregar(0);
  }
  function card(x, equipe) {
    const id = esc(x.id), dia = new Date(x.em).toLocaleDateString('pt-BR');
    return `<article class="ficha pedido">
      <h3>${tipos[x.tipo]} · ${estados[x.estado]}</h3>
      <div class="sub">${dia}${equipe && x.apelido ? ' · ' + esc(x.apelido) : ''}</div>
      <p>${esc(x.texto)}</p>
      ${equipe ? `<label class="campo">Situação<select>${opcoes(estados,x.estado)}</select></label>
        <button class="b largo" data-a="situacaoPedido" data-v="${id}">Salvar situação</button>` :
        `<button class="b solto" data-a="excluirPedido" data-v="${id}">Excluir envio</button>`}
      </article>`;
  }
  async function carregar(de) {
    const raiz = $('#pedidos'), sessao = C.conta.sessao;
    const q = consulta = { ...consulta, de };
    const params = new URLSearchParams({ tipo: q.tipo, estado: q.estado, equipe: q.equipe ? '1' : '0', de });
    raiz.textContent = 'Carregando…';
    folha.scrollTop = 0;
    try {
      const { lista, mais } = await C.pede('GET', '/sugestoes?' + params);
      if (!atual(raiz, sessao) || consulta !== q) return;
      if (!lista.length && de) return carregar(Math.max(0, de - 10));
      raiz.innerHTML = (lista.length ? lista.map(x => card(x, q.equipe)).join('') :
        `<p class="sub">${q.equipe ? 'Nenhum pedido encontrado.' : 'Você ainda não enviou mensagens.'}</p>`) +
        (de ? `<button class="b largo" data-a="pagPedidos" data-v="${de - 10}">Anteriores</button>` : '') +
        (mais ? `<button class="b largo" data-a="pagPedidos" data-v="${de + 10}">Próximos</button>` : '');
    } catch (e) {
      if (!atual(raiz, sessao) || consulta !== q) return;
      raiz.innerHTML = `<button class="b largo" data-a="pagPedidos" data-v="${de}">Tentar novamente</button>`;
      falha(e);
    }
  }
  async function mudar(id, b, apagar) {
    const sessao = C.conta.sessao;
    b.disabled = true;
    try {
      if (apagar) await C.pede('DELETE', '/sugestoes?id=' + encodeURIComponent(id));
      else await C.pede('PUT', '/sugestoes', { id, estado: $('select', b.closest('article')).value });
      if (atual(b, sessao)) { carregar(consulta.de); avisar(apagar ? 'Envio excluído.' : 'Situação salva.'); }
    } catch (e) { if (atual(b, sessao)) falha(e); }
    finally { b.disabled = false; }
  }
  return { enviar, acoes: {
    sugestoes: escrever, meusPedidos: () => listar(false), caixaPedidos: () => listar(true), pagPedidos: v => carregar(+v),
    situacaoPedido: (id, b) => mudar(id, b, false),
    excluirPedido: (id, b) => {
      b.outerHTML = `<div class="dois"><button class="b" data-a="cancelarExclusao">Cancelar</button><button class="b" data-a="confirmarExclusao" data-v="${esc(id)}">Sim, excluir</button></div>`;
    },
    cancelarExclusao: () => carregar(consulta.de), confirmarExclusao: (id,b) => mudar(id,b,true)
  } };
}
