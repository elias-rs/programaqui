// A prática de Git: um terminal de treino, os arquivos da pasta e o desenho da história
import { h, bt, troca, ic } from '../nucleo/h.js';
import { D, grava, conclui } from '../nucleo/loja.js';
import { vai, moldura, btTema } from '../nucleo/app.js';
import { licao, CAMINHOS } from '../dados/trilha.js';
import { prepara, confere } from '../nucleo/git.js';
import { historia, lugares, github } from '../nucleo/grafo.js';
import { toca } from '../nucleo/som.js';
import { aula } from './aula.js';
import { pronto } from './Codigo.js';
export default function Git({ n, direto }) {
  const l = licao(n),
    col = h('div.col'),
    R = bt('Conferir', () => conferir(), 'forte', 'ok');
  const certo = prepara(l.prep);
  l.cmds.forEach(c => certo.faz(c));
  let t = prepara(l.prep),
    tent = 0,
    aberto = null,
    passou = false,
    hist = [],
    ih = 0;
  // O caminho feito fica guardado: ao voltar, os comandos são refeitos na mesma ordem
  const feito = () => (Array.isArray(D.cod[n]) ? D.cod[n] : (D.cod[n] = []));
  const guarda = x => (feito().push(x), feito().length > 400 && feito().shift(), grava());
  const saida = h('div.saida-g'),
    cam = h('span.pr'),
    entra = h('input.entrada', { 'aria-label': 'Comando', autocomplete: 'off', spellcheck: 'false', autocapitalize: 'off' }),
    term = h('div.terminal', { 'aria-label': 'Terminal', onclick: () => getSelection().isCollapsed && entra.focus() }, saida, h('div.pr-l', {}, cam, entra)),
    arqs = h('div.arqs-g'),
    lado = h('section.historia', { 'aria-label': 'História' }),
    lista = h('ul.testes'),
    res = h('div.resultado', { role: 'status' });
  const poeTestes = T => troca(lista, T.map(([x, ok, det]) => h('li', { cls: ok === null ? '' : ok ? 'certo' : 'falta' }, h('span.bola'), h('span', {}, x, det && !ok && h('small', {}, det)))));
  const lin = (L, alvo) => {
    for (const [k, x] of L) k === 'limpa' ? troca(alvo) : alvo.append(h('div', { cls: k ? 'g-' + k : '' }, x || '\u200b'));
  };
  function pinta() {
    cam.textContent = `${t.nome}${t.ramo() ? ` (${t.ramo()})` : ''} $ `;
    troca(lado, h('h2.rot', {}, 'História'), historia(t), Object.keys(t.hub).length > 0 && [h('h2.rot', {}, 'No GitHub'), github(t)]);
    const N = Object.keys(t.p.arq).sort();
    if (aberto && t.p.arq[aberto] === undefined) aberto = null;
    const s = aberto && h('textarea', { 'aria-label': 'Conteúdo de ' + aberto, spellcheck: 'false', value: t.p.arq[aberto].replace(/\n$/, ''), oninput: () => (sal.disabled = false) }),
      sal = aberto && bt('Salvar', () => salva(aberto, s.value), 'forte');
    if (sal) sal.disabled = true;
    troca(
      arqs,
      h('div.arqs-l', {}, h('span.rot', {}, t.nome), N.map(f => h('button.ficha-a', { 'aria-pressed': String(f === aberto), onclick: () => ((aberto = f === aberto ? null : f), pinta()) }, f)), h('button.mini', { 'aria-label': 'Novo arquivo', title: 'Novo arquivo', onclick: novo }, ic('mais', 17, 2.2))),
      aberto ? h('div.edita', {}, s, sal) : lugares(t)
    );
  }
  function novo() {
    const c = h('input', { 'aria-label': 'Nome do arquivo', placeholder: 'nome.txt', autocomplete: 'off', spellcheck: 'false' }),
      ok = () => {
        const f = c.value.trim();
        if (!f || /\s/.test(f) || t.p.arq[f] !== undefined) return pinta();
        aplica(['cria', f]);
        guarda(['cria', f]);
        aberto = f;
        pinta();
        arqs.querySelector('textarea').focus();
      };
    c.addEventListener('keydown', e => (e.key === 'Enter' ? (e.stopPropagation(), ok()) : e.key === 'Escape' && pinta()));
    arqs.firstChild.append(h('span.novo-a', {}, c, h('button.mini.larga', { onclick: ok }, 'Criar')));
    c.focus();
  }
  const aplica = x => (Array.isArray(x) ? void (x[0] === 'cria' ? (t.p.arq[x[1]] ??= '') : (t.p.arq[x[1]] = x[2] ? x[2].replace(/\n*$/, '') + '\n' : '')) : t.faz(x));
  function salva(f, v) {
    aplica(['salva', f, v]);
    guarda(['salva', f, v]);
    lin([['f', `(${f} salvo pelo painel)`]], saida);
    pinta();
    entra.focus();
  }
  function comando(x) {
    if (!x.trim()) return;
    hist.push(x);
    ih = hist.length;
    saida.append(h('div', {}, h('span.pr', {}, cam.textContent), x));
    if (/^\s*%/.test(x)) lin([['e', 'Comando não encontrado. Digite ajuda para ver os comandos.']], saida);
    else (lin(t.faz(x), saida), guarda(x));
    pinta();
    term.scrollTop = term.scrollHeight;
  }
  entra.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      const x = entra.value;
      entra.value = '';
      comando(x);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      ih = Math.max(0, Math.min(hist.length, ih + (e.key === 'ArrowUp' ? -1 : 1)));
      entra.value = hist[ih] || '';
    } else if (e.key === 'Tab' && entra.value) {
      // Tab completa nomes de arquivo, pasta e ramo
      const m = /^(.*\s)?(\S+)$/.exec(entra.value),
        O = [...Object.keys(t.p.arq), ...(t.aqui === '~' ? Object.keys(t.pastas).filter(p => p !== '~') : []), ...(t.p.repo ? Object.keys(t.p.repo.ramos) : [])].filter(o => m && m[1] && o.startsWith(m[2]));
      if (O.length === 1) (entra.value = m[1] + O[0]), e.preventDefault();
    }
  });
  function conferir() {
    const T = confere(t, certo, l.usa || []);
    poeTestes(T);
    if (T.every(x => x[1])) {
      if (!passou) toca('fim');
      passou = true;
      conclui(n, Math.max(60, 100 - tent * 10));
      troca(res, pronto(l));
      res.scrollIntoView({ block: 'nearest' });
    } else {
      tent += 1;
      toca('erro');
      troca(res, h('p', {}, 'Ainda falta algo. Veja a lista acima.'), tent > 1 && h('p.dica-c', {}, h('b', {}, 'Dica: '), l.d), tent > 2 && h('details.solucao', {}, h('summary', {}, 'Ver uma solução'), h('pre', {}, l.cmds.map(c => (c.startsWith('%escreve') ? c.replace(/^%escreve (\S+) (.*)$/, (_, f, x) => `(no painel, ${f}: ${x.replace(/\\n/g, ' / ')})`) : c)).join('\n'))));
    }
  }
  function recomeca() {
    D.cod[n] = [];
    grava();
    t = prepara(l.prep);
    aberto = null;
    troca(saida, h('div.g-f', {}, 'Terminal de treino. Digite ajuda para ver os comandos.'));
    troca(res);
    poeTestes(iniciais);
    pinta();
    entra.focus();
  }
  const iniciais = confere(certo, certo, l.usa || []).map(x => [x[0], null]);
  poeTestes(iniciais);
  saida.append(h('div.g-f', {}, 'Terminal de treino. Digite ajuda para ver os comandos.'));
  feito().forEach(x => {
    if (typeof x === 'string') (saida.append(h('div', {}, h('span.pr', {}, `${t.nome}${t.ramo() ? ` (${t.ramo()})` : ''} $ `), x)), lin(t.faz(x), saida), hist.push(x));
    else aplica(x);
  });
  ih = hist.length;
  pinta();
  const oficina = h(
    'div.oficina',
    {},
    h('section.tarefa', { 'aria-label': 'Tarefa' }, h('h1', {}, l.t), h('ol.passos-t', {}, l.p.map(x => h('li', {}, h('span', {}, x)))), h('p.dica-c', {}, h('b', {}, 'Lembrete: '), l.d), h('h2.rot', {}, 'Conferência'), lista, res, h('button.elo', { onclick: () => vai('Documentacao', { p: l.doc, volta: ['Git', { n, direto: true }, l.t] }) }, 'Ler no guia'), h('div.linha', {}, bt('Rever a aula', () => abreAula()), bt('Recomeçar', recomeca))),
    h('section.mesa-c', {}, arqs, h('div.term-t', {}, 'Terminal'), term),
    lado
  );
  const au = aula(n, l.aula, () => abrePratica(), 'Praticar no terminal');
  const abreAula = () => {
    troca(col, h('div.licao', {}, au.el));
    R.hidden = true;
    au.abre(0);
  };
  const abrePratica = () => {
    au.para();
    R.hidden = false;
    troca(col, oficina);
    term.scrollTop = term.scrollHeight;
    entra.focus();
  };
  return {
    el: moldura({ caminho: [['Git e GitHub', () => vai('Trilha', { j: 'git' })], [`${l.i}. ${l.t}`]], acoes: [btTema(), R], area: 'Trilha', rodape: [h('span', {}, 'Nada aqui mexe nos seus arquivos'), h('span', {}, `Lição ${l.i} de ${CAMINHOS.git.L.length}`)], corpo: col }),
    titulo: l.t,
    doc: l.doc,
    pronta: () => (direto ? abrePratica() : abreAula()),
    sai: () => au.para(),
    tecla(e, c) {
      if (R.hidden) return e.key === 'Enter' && document.activeElement === document.body && (au.prox(), true);
      if (e.key === 'F5' || (c && e.key === 'Enter')) return conferir(), true;
    }
  };
}
