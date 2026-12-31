import { h, ic, ling, bt } from '../nucleo/h.js';
import { D, perfil, feita, seguidos } from '../nucleo/loja.js';
import { vai, moldura, btTema } from '../nucleo/app.js';
import { LICOES, TOTAL, JORNADAS } from '../dados/trilha.js';
export const proxima = () => LICOES.find(l => l.n >= (D.onde || 1) && !feita(l.n)) || LICOES.find(l => !feita(l.n)) || LICOES[0];
export const abreLicao = n => {
  const l = LICOES[n - 1];
  D.onde = n;
  vai(l.tipo === 'codigo' ? 'Codigo' : 'Licao', { n });
};
export default function Inicio() {
  const p = proxima(),
    f = LICOES.filter(l => feita(l.n)).length;
  const corpo = h(
    'div.pag.duas',
    {},
    h(
      'section.larga',
      {},
      h('h1', {}, 'Escolha uma jornada'),
      h('p.sub', {}, 'Da lógica ao primeiro jogo, com código de verdade desde o começo.'),
      h(
        'div.jornadas',
        {},
        JORNADAS.map(([l, n, d, ok]) =>
          h('button.jornada', { estilo: `--cor:var(--l-${l})`, disabled: !ok, onclick: () => vai('Trilha') }, ling(l, 56), h('span.j-t', {}, h('b', {}, n), h('span', {}, d), h('strong', {}, ok ? (f ? `${f} de ${TOTAL} lições feitas` : `${TOTAL} lições prontas`) : 'Em preparação')))
        )
      )
    ),
    h(
      'aside.estreita',
      {},
      h('section', {}, h('h2.rot', {}, f ? 'Continuar' : 'Começar'), h('button.cont', { onclick: () => abreLicao(p.n) }, h('b', {}, p.t), h('span', {}, `Python, lição ${p.n} de ${TOTAL}`), h('span.barra', {}, h('i', { estilo: `width:${(f / TOTAL) * 100}%` })))),
      h('section', {}, h('h2.rot', {}, 'Para crianças'), h('p', {}, 'Um robô, uma bandeira e as primeiras ordens. Sem precisar ler código.'), bt('Abrir o Infantil', () => vai('Infantil'), '', 'crianca')),
      h('section', {}, h('h2.rot', {}, 'Documentação'), h('p', {}, 'O tutorial oficial do Python em português, sem internet.'), bt('Abrir a documentação', () => vai('Documentacao'), '', 'doc')),
      h('section', {}, h('h2.rot', {}, 'Atalhos'), h('dl.atalhos', {}, [['F5', 'Executar o código'], ['F1', 'Abrir a documentação'], ['Ctrl P', 'Ver as lições'], ['Ctrl K', 'Trocar o tema'], ['Ctrl +', 'Aumentar a interface'], ['F8', 'Ligar ou desligar o som']].map(([a, b]) => [h('dt', {}, a), h('dd', {}, b)])))
    )
  );
  const s = seguidos();
  return { el: moldura({ caminho: [[perfil.nome ? 'Olá, ' + perfil.nome : 'Visitante']], acoes: [btTema()], rodape: [h('span', {}, 'Funciona sem internet'), s > 1 && h('span', {}, `${s} dias seguidos`)], corpo }), titulo: 'Início' };
}
