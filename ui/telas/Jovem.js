import { h, ling, bt } from '../nucleo/h.js';
import { feita, perfil } from '../nucleo/loja.js';
import { vai, moldura, btTema } from '../nucleo/app.js';
import { licao } from '../dados/trilha.js';
import { MISSOES } from '../dados/jovem.js';
import { abreLicao } from './Inicio.js';
// Missões curtas do Ensino Médio. A última lição de cada uma é o projeto para mostrar
export default function Jovem() {
  const prontas = MISSOES.filter(m => m.L.every(feita)).length;
  const corpo = h(
    'div.pag',
    {},
    h('h1', {}, 'O que você quer criar?'),
    h('p.sub', {}, 'Cada missão tem sete lições curtas e termina em um projeto seu.'),
    h(
      'div.missoes',
      {},
      MISSOES.map(m => {
        const f = m.L.filter(feita).length,
          prox = m.L.find(n => !feita(n)) || m.L[0];
        return h(
          'section.missao',
          { estilo: `--cor:var(--l-${m.l})`, 'aria-label': m.nome },
          h('div.m-topo', {}, ling(m.l, 52), h('div', {}, h('h2', {}, m.nome), h('p', {}, m.oq))),
          h(
            'ol',
            {},
            m.L.map((n, i) =>
              h(
                'li',
                {},
                h(
                  'button',
                  {
                    cls: (feita(n) ? 'feita' : n === prox ? 'vez' : '') + (i === m.L.length - 1 ? ' projeto' : ''),
                    onclick: () => abreLicao(n)
                  },
                  h('i', { 'aria-hidden': 'true' }, feita(n) ? '✓' : i + 1),
                  h('span', {}, licao(n).t)
                )
              )
            )
          ),
          h(
            'div.linha',
            {},
            bt(!f ? 'Começar' : f < m.L.length ? 'Continuar' : 'Refazer', () => abreLicao(prox), f < m.L.length ? 'forte' : '', 'seta'),
            h('span.fraco', {}, `${f} de ${m.L.length}`)
          )
        );
      })
    )
  );
  return {
    el: moldura({
      caminho: [['Início', () => vai('Inicio')], ['Jovem']],
      acoes: [btTema()],
      area: 'Jovem',
      rodape: [h('span', {}, `${prontas} de ${MISSOES.length} missões prontas`), perfil && perfil.nome && h('span', {}, perfil.nome)],
      corpo
    }),
    titulo: 'Jovem'
  };
}
