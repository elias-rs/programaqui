import { h, ic, bt } from '../nucleo/h.js';
import { D, feita } from '../nucleo/loja.js';
import { vai, moldura, btTema } from '../nucleo/app.js';
import { CAMINHOS } from '../dados/trilha.js';
import { proxima, abreLicao } from './Inicio.js';
export default function Trilha({ j } = {}) {
  const p = proxima(j),
    c = CAMINHOS[p.j],
    f = c.L.filter(l => feita(l.n)).length,
    docs = c.id === 'git' ? 'git/inicio' : c.id === 'py' ? undefined : `guia/${c.id}-1`;
  let aqui = null;
  const linha = l => {
    const v = D.prog[l.n],
      b = h('button.li', { cls: l === p ? 'agora' : '', onclick: () => abreLicao(l.n) }, h('span.num', {}, l.i), h('span.marca-f', {}, v ? ic('ok', 17, 2.6) : l === p ? h('i') : null), h('span.t', {}, l.t), h('span.fraco', {}, v ? v.q + '%' : /^(Desafio|Projeto)/.test(l.t) ? l.t.split(':')[0] : ''));
    if (l === p) aqui = b;
    return b;
  };
  const etapas = c.etapas.map((e, i) =>
    h(
      'section.etapa',
      { id: 'etapa' + i },
      h('div.et-t', {}, h('h2', {}, c.etapas.length > 1 ? `${i + 1}. ${e.nome}` : e.nome), h('span.fraco', {}, e.desc)),
      h('div.unidades', {}, e.un.map(u => h('div.unidade', {}, h('h3', {}, u.nome, h('span.fraco', {}, `${u.L.filter(l => feita(l.n)).length} de ${u.L.length}`)), u.L.map(linha))))
    )
  );
  const corpo = h(
    'div.pag',
    {},
    h('section.capa', {}, h('div', {}, h('h1', {}, p.t), h('p.sub', {}, `Lição ${p.i}. ${p.o}.`)), bt(f ? 'Continuar' : 'Começar', () => abreLicao(p.n), 'forte', 'roda')),
    c.etapas.length > 1 &&
      h('nav.salta', { 'aria-label': 'Etapas' }, c.etapas.map((e, i) => {
        const L = e.un.flatMap(u => u.L),
          k = L.filter(l => feita(l.n)).length;
        return h('button', { onclick: () => etapas[i].scrollIntoView({ block: 'start', behavior: 'smooth' }) }, h('b', {}, e.nome), h('span', {}, `${k} de ${L.length}`));
      })),
    etapas
  );
  return {
    el: moldura({ caminho: [['Início', () => vai('Inicio')], [c.nome]], acoes: [btTema(), bt('Documentação', () => vai('Documentacao', { p: docs, volta: ['Trilha', { j: c.id }, c.nome] }), '', 'doc')], area: 'Trilha', rodape: [h('span', {}, `${f} de ${c.L.length} lições feitas`), h('span', {}, 'Todas estão abertas: escolha por onde quiser')], corpo }),
    titulo: c.nome,
    pronta: () => f > 3 && aqui && aqui.scrollIntoView({ block: 'center' })
  };
}
