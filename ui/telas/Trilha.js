import { h, ic, bt } from '../nucleo/h.js';
import { D, feita } from '../nucleo/loja.js';
import { vai, moldura, btTema } from '../nucleo/app.js';
import { ETAPAS, DEPOIS, TOTAL, LICOES } from '../dados/trilha.js';
import { proxima, abreLicao } from './Inicio.js';
export default function Trilha() {
  const p = proxima(),
    f = LICOES.filter(l => feita(l.n)).length;
  let aqui = null;
  const linha = l => {
    const v = D.prog[l.n],
      b = h('button.li', { cls: l === p ? 'agora' : '', onclick: () => abreLicao(l.n) }, h('span.num', {}, l.n), h('span.marca-f', {}, v ? ic('ok', 17, 2.6) : l === p ? h('i') : null), h('span.t', {}, l.t), h('span.fraco', {}, v ? v.q + '%' : /^(Desafio|Projeto)/.test(l.t) ? l.t.split(':')[0] : ''));
    if (l === p) aqui = b;
    return b;
  };
  const corpo = h(
    'div.pag',
    {},
    h('section.capa', {}, h('div', {}, h('h1', {}, p.t), h('p.sub', {}, `Lição ${p.n}. ${p.o}.`)), bt(f ? 'Continuar' : 'Começar', () => abreLicao(p.n), 'forte', 'roda')),
    ETAPAS.map((e, i) =>
      h(
        'section.etapa',
        {},
        h('div.et-t', {}, h('h2', {}, `${i + 1}. ${e.nome}`), h('span.fraco', {}, e.desc)),
        h('div.unidades', {}, e.un.map(u => h('div.unidade', {}, h('h3', {}, u.nome, h('span.fraco', {}, `${u.L.filter(l => feita(l.n)).length} de ${u.L.length}`)), u.L.map(linha)))),
        e.falta && h('p.fraco', {}, `Mais ${e.falta} lições desta etapa chegam nas próximas versões.`)
      )
    ),
    h('section.etapa', {}, h('div.et-t', {}, h('h2', {}, 'Próximas etapas'), h('span.fraco', {}, 'Em preparação')), h('ul.depois', {}, DEPOIS.map(([n, q], i) => h('li', {}, h('b', {}, `${i + 3}. ${n}`), h('span.fraco', {}, `${q} lições`)))))
  );
  return {
    el: moldura({ caminho: [['Início', () => vai('Inicio')], ['Python']], acoes: [btTema(), bt('Documentação', () => vai('Documentacao', { volta: ['Trilha', {}, 'Jornada de Python'] }), '', 'doc')], area: 'Trilha', rodape: [h('span', {}, `${f} de ${TOTAL} lições feitas`), h('span', {}, 'Todas estão abertas: escolha por onde quiser')], corpo }),
    titulo: 'Jornada de Python',
    pronta: () => f > 3 && aqui && aqui.scrollIntoView({ block: 'center' })
  };
}
