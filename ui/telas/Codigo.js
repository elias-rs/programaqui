import { h, ic, bt, troca, ling } from '../nucleo/h.js';
import { D, grava, conclui, ap, muda } from '../nucleo/loja.js';
import { vai, moldura, btTema } from '../nucleo/app.js';
import { LICOES, TOTAL } from '../dados/trilha.js';
import { editor } from '../nucleo/editor.js';
import { terminal } from '../nucleo/terminal.js';
import { roda, liga, versao } from '../nucleo/python.js';
import { toca } from '../nucleo/som.js';
import { aula } from './aula.js';
import { fim } from './Licao.js';
import { abreLicao } from './Inicio.js';
export const btRoda = f => {
  const b = h('button.bt.forte', { onclick: f }),
    poe = on => troca(b, ic(on ? 'para' : 'roda', 16, 2.4), on ? 'Parar' : 'Executar');
  poe(false);
  return { b, poe };
};
export const aba = (nome, l = 'py') => h('span.aba', {}, ling(l, 17), nome);
export default function Codigo({ n, direto }) {
  const l = LICOES[n - 1],
    col = h('div.col');
  let tent = 0,
    vivo = true,
    passou = false;
  const situ = h('span', {}, 'Linha 1, coluna 1'),
    vs = h('span', {}, 'Python');
  const testes = l.q.map(q => h('li', {}, h('span.bola'), q[0]));
  const res = h('div.resultado', { role: 'status' });
  const ed = editor({
    valor: D.cod[n] ?? l.ini,
    modelo: l.livre ? '' : l.m,
    muda: v => {
      D.cod[n] = v;
      grava();
    },
    move: p => (situ.textContent = `Linha ${p.l}, coluna ${p.c}`)
  });
  const R = btRoda(() => executa());
  const term = terminal({
    async aoFim({ r, linha, parou, espera }) {
      R.poe(!!espera);
      if (espera || parou) return;
      if (linha) ed.marca(linha);
      if (r.erro) return void ((tent += 1), toca('erro'));
      const cod = ed.valor(),
        ok = [];
      for (const q of l.q) {
        try {
          const x = await roda({ cod, entradas: q[2] || [], testes: [q[1]] });
          ok.push(!!x.testes[0]);
        } catch (e) {
          return;
        }
      }
      if (!vivo) return;
      testes.forEach((t, i) => (t.classList.toggle('certo', ok[i]), t.classList.toggle('falta', !ok[i])));
      if (ok.every(Boolean)) {
        const nota = Math.max(60, 100 - tent * 10);
        if (!passou) toca('fim');
        passou = true;
        conclui(n, nota);
        const p = LICOES[n];
        troca(res, h('b', {}, 'Lição concluída!'), h('div.linha', {}, p ? bt('Próxima lição', () => abreLicao(p.n), 'forte', 'seta') : bt('Ver a trilha', () => vai('Trilha'), 'forte')));
      } else {
        tent += 1;
        toca('erro');
        troca(res, h('p', {}, 'O programa rodou, mas ainda falta algo. Veja a lista acima.'), tent > 1 && h('p.dica-c', {}, h('b', {}, 'Dica: '), l.d));
      }
    }
  });
  const executa = () => {
    if (term.ocupado()) return term.para();
    if (!ed.valor().trim()) return term.diz(h('span.fraco', {}, 'Escreva o código antes de executar.'));
    R.poe(true);
    term.roda(ed.valor(), l.arq);
  };
  const aj = h('button.chave', { role: 'switch', 'aria-checked': ap().ajuda, onclick: () => (muda({ ajuda: !ap().ajuda }), aj.setAttribute('aria-checked', ap().ajuda), ed.refaz(), ed.foco()) }, h('i'), 'Digitar junto');
  const oficina = h(
    'div.oficina',
    {},
    h(
      'section.tarefa',
      { 'aria-label': 'Tarefa' },
      h('h1', {}, l.t),
      h('ol.passos-t', {}, l.p.map(x => h('li', {}, x))),
      h('p.dica-c', {}, h('b', {}, 'Lembrete: '), l.d),
      h('h2.rot', {}, 'Conferência'),
      h('ul.testes', {}, testes),
      res,
      h('button.elo', { onclick: () => vai('Documentacao', { p: l.doc, volta: ['Codigo', { n, direto: true }, l.t] }) }, 'Ler na documentação oficial'),
      h('div.linha', {}, bt('Rever a aula', () => abreAula()), bt('Recomeçar', () => (ed.poe(l.ini), ed.foco())))
    ),
    h('section.mesa-c', {}, h('div.abas', {}, aba(l.arq), h('span.vao'), !l.livre && aj), ed.el, h('div.term-t', {}, 'Terminal'), term.el)
  );
  const au = aula(n, l.aula, () => abreEditor(), 'Ir para o editor');
  const abreAula = () => {
    troca(col, h('div.licao', {}, au.el));
    R.b.hidden = true;
    au.abre(0);
  };
  const abreEditor = () => {
    R.b.hidden = false;
    troca(col, oficina);
    ed.refaz();
    ed.foco();
  };
  liga().then(v => (vs.textContent = 'Python ' + v), () => (vs.textContent = 'Python não abriu'));
  return {
    el: moldura({ caminho: [['Python', () => vai('Trilha')], [`${n}. ${l.t}`]], acoes: [btTema(), R.b], area: 'Trilha', rodape: [vs, situ, h('span', {}, 'Espaços: 4'), h('span', {}, `Lição ${n} de ${TOTAL}`)], corpo: col }),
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
