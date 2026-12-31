import { h, ic, bt, troca, ling } from '../nucleo/h.js';
import { D, grava, conclui, ap, muda } from '../nucleo/loja.js';
import { vai, moldura, btTema } from '../nucleo/app.js';
import { licao, CAMINHOS } from '../dados/trilha.js';
import { editor } from '../nucleo/editor.js';
import { terminal } from '../nucleo/terminal.js';
import { roda, liga } from '../nucleo/python.js';
import { pinta } from '../nucleo/cores.js';
import { toca } from '../nucleo/som.js';
import { aula } from './aula.js';
import { abreLicao } from './Inicio.js';
export const btRoda = f => {
  const b = h('button.bt.forte', { onclick: f }),
    poe = on => troca(b, ic(on ? 'para' : 'roda', 16, 2.4), on ? 'Parar' : 'Executar');
  poe(false);
  return { b, poe };
};
export const aba = (nome, l = 'py', extra) => h(extra ? 'button.aba' : 'span.aba', extra || {}, l && ling(l, 17), nome);
// O fim de uma lição prática: elogio e o próximo passo
export const pronto = l => [h('b', {}, 'Lição concluída!'), h('div.linha', {}, l.prox ? bt('Próxima lição', () => abreLicao(l.prox.n), 'forte', 'seta') : bt('Ver a trilha', () => vai('Trilha', { j: l.j }), 'forte'))];
export default function Codigo({ n, direto }) {
  const l = licao(n),
    velha = !!l.q,
    temJan = !velha && /tkinter/.test(l.m),
    col = h('div.col');
  let tent = 0,
    vivo = true,
    passou = false,
    parou = false;
  const situ = h('span', {}, 'Linha 1, coluna 1'),
    vs = h('span', {}, 'Python'),
    lista = h('ul.testes'),
    res = h('div.resultado', { role: 'status' });
  const poeTestes = T => troca(lista, T.map(([t, ok, det]) => h('li', { cls: ok === null ? '' : ok ? 'certo' : 'falta' }, h('span.bola'), h('span', {}, t, det && !ok && h('small', {}, det)))));
  poeTestes(velha ? l.q.map(q => [q[0], null]) : [[l.aberto ? 'O programa abre e roda sem erro' : temJan ? 'A janela faz o que foi pedido' : 'O resultado é o pedido', null], ...(l.usa || []).map(u => ['Usa ' + u, null])]);
  const ed = editor({
    valor: D.cod[n] ?? l.ini,
    modelo: l.livre ? '' : l.m,
    muda: v => {
      D.cod[n] = v;
      grava();
    },
    move: p => (situ.textContent = `Linha ${p.l}, coluna ${p.c}`)
  });
  const R = btRoda(() => executa()),
    vista = h('section.vista', { hidden: true, 'aria-label': 'Janela do programa' });
  async function confere(cod) {
    if (velha) {
      const T = [];
      for (const q of l.q) T.push([q[0], !!(await roda({ cod, entradas: q[2] || [], testes: [q[1]] })).testes[0]]);
      return T;
    }
    return roda({ faz: 'confere', cod, modelo: l.aberto ? cod : l.m, casos: l.casos, acoes: l.acoes, arquivos: l.arquivos, usa: l.usa });
  }
  function resultado(T) {
    if (!vivo) return;
    poeTestes(l.aberto ? [['O programa abre e roda sem erro', T.filter(t => !/^Usa /.test(t[0])).every(t => t[1])], ...T.filter(t => /^Usa /.test(t[0]))] : T);
    if (T.every(t => t[1])) {
      if (!passou) toca('fim');
      passou = true;
      conclui(n, Math.max(60, 100 - tent * 10));
      troca(res, pronto(l));
      res.scrollIntoView({ block: 'nearest' });
    } else {
      tent += 1;
      toca('erro');
      ajuda('O programa rodou, mas ainda falta algo. Veja a lista acima.');
    }
  }
  const ajuda = t => (troca(res, h('p', {}, t), tent > 1 && h('p.dica-c', {}, h('b', {}, 'Dica: '), l.d), tent > 2 && h('button.elo', { onclick: () => mostra('solução') }, 'Ver uma solução')), res.scrollIntoView({ block: 'nearest' }));
  const term = terminal({
    vista,
    arquivos: () => l.arquivos || {},
    async aoFim({ r, linha, parou: p, espera, janela, fechou }) {
      R.poe(!!espera || (!!janela && !fechou));
      if (p) return (parou = true);
      if (linha) ed.marca(linha);
      if (espera || janela) return;
      if (r.erro) return (tent += 1), toca('erro'), tent > 2 && ajuda('Leia a mensagem no terminal: ela diz a linha e o motivo.');
      if (temJan) return;
      const cod = ed.valor();
      try {
        resultado(await confere(cod));
      } catch (e) {}
    }
  });
  async function executa() {
    if (term.ocupado()) return term.para();
    const cod = ed.valor();
    if (!cod.trim()) return term.diz(h('span.fraco', {}, 'Escreva o código antes de executar.'));
    mostra(l.arq);
    parou = false;
    R.poe(true);
    if (temJan) {
      // A conferência usa a mesma janela do motor: vem antes, e depois a pessoa brinca com a dela
      term.trabalha(true);
      term.diz(h('div.fraco', {}, 'Conferindo...'));
      let T = null;
      try {
        T = await confere(cod);
      } catch (e) {}
      if (!vivo || parou) return;
      if (T && T[0] && T[0][0] !== 'Executa sem erro') resultado(T);
    }
    term.roda(cod, l.arq);
  }
  // Abas: o arquivo da lição, os que vieram prontos e, depois de três tentativas, uma solução
  const abas = h('div.abas'),
    folha = h('div.so-ler', { hidden: true, tabindex: 0 }),
    F = l.arquivos || {};
  function mostra(qual) {
    const meu = qual === l.arq;
    const nomes = [l.arq, ...Object.keys(F).filter(f => F[f].trim()), ...(tent > 2 || qual === 'solução' ? ['solução'] : [])];
    troca(abas, nomes.map(f => aba(f, /\.py$/.test(f) || f === 'solução' ? 'py' : null, nomes.length > 1 ? { 'aria-pressed': String(f === qual), onclick: () => mostra(f) } : null)), h('span.vao'), meu && !l.livre && aj);
    ed.el.hidden = !meu;
    folha.hidden = meu;
    if (!meu) troca(folha, h('pre', {}, qual === 'solução' || /\.py$/.test(qual) ? pinta(qual === 'solução' ? l.m : F[qual]) : F[qual]));
  }
  const aj = h('button.chave', { role: 'switch', 'aria-checked': ap().ajuda, onclick: () => (muda({ ajuda: !ap().ajuda }), aj.setAttribute('aria-checked', ap().ajuda), ed.refaz(), ed.foco()) }, h('i'), 'Digitar junto');
  mostra(l.arq);
  const oficina = h(
    'div.oficina',
    {},
    h(
      'section.tarefa',
      { 'aria-label': 'Tarefa' },
      h('h1', {}, l.t),
      h('ol.passos-t', {}, l.p.map(x => h('li', {}, h('span', {}, x)))),
      h('p.dica-c', {}, h('b', {}, 'Lembrete: '), l.d),
      h('h2.rot', {}, 'Conferência'),
      lista,
      res,
      h('button.elo', { onclick: () => vai('Documentacao', { p: l.doc, volta: ['Codigo', { n, direto: true }, l.t] }) }, 'Ler na documentação'),
      h('div.linha', {}, bt('Rever a aula', () => abreAula()), bt('Recomeçar', () => (ed.poe(l.ini), mostra(l.arq), ed.foco())))
    ),
    h('section.mesa-c', {}, abas, ed.el, folha, h('div.term-t', {}, 'Terminal'), term.el),
    vista
  );
  const au = aula(n, l.aula, () => abreEditor(), 'Ir para o editor');
  const abreAula = () => {
    if (term.ocupado()) term.para();
    troca(col, h('div.licao', {}, au.el));
    R.b.hidden = true;
    au.abre(0);
  };
  const abreEditor = () => {
    au.para();
    R.b.hidden = false;
    troca(col, oficina);
    ed.refaz();
    ed.foco();
  };
  liga().then(v => (vs.textContent = 'Python ' + v), () => (vs.textContent = 'Python não abriu'));
  return {
    el: moldura({ caminho: [['Python', () => vai('Trilha', { j: 'py' })], [`${l.i}. ${l.t}`]], acoes: [btTema(), R.b], area: 'Trilha', rodape: [vs, situ, h('span', {}, 'Espaços: 4'), h('span', {}, `Lição ${l.i} de ${CAMINHOS[l.j].L.length}`)], corpo: col }),
    titulo: l.t,
    doc: l.doc,
    pronta: () => (direto ? abreEditor() : abreAula()),
    sai: () => ((vivo = false), au.para(), term.fecha()),
    tecla(e, c) {
      if (R.b.hidden) return e.key === 'Enter' && document.activeElement === document.body && (au.prox(), true);
      if (e.key === 'F5' || (c && e.key === 'Enter')) return executa(), true;
    }
  };
}
