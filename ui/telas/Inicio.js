import { h, ic, ling, bt } from '../nucleo/h.js';
import { D, perfil, feita, seguidos } from '../nucleo/loja.js';
import { vai, moldura, btTema, ve } from '../nucleo/app.js';
import { licao, CAMINHOS, JORNADAS } from '../dados/trilha.js';
// A próxima lição da jornada pedida, ou da última em que a pessoa mexeu
export const proxima = j => {
  const at = licao(D.onde || 1),
    c = CAMINHOS[j || (at && at.j) || 'py'],
    ini = at && at.j === c.id ? at.n : 0;
  return c.L.find(l => l.n >= ini && !feita(l.n)) || c.L.find(l => !feita(l.n)) || c.L[0];
};
const feitas = c => c.L.filter(l => feita(l.n)).length;
export const abreLicao = n => {
  D.onde = n;
  vai({ codigo: 'Codigo', git: 'Git', programa: 'Programa', pagina: 'Programa', instala: 'Instala' }[licao(n).tipo] || 'Licao', { n });
};
export default function Inicio() {
  const p = proxima(),
    c = CAMINHOS[p.j],
    f = feitas(c),
    alguma = Object.values(CAMINHOS).some(feitas);
  const corpo = h(
    'div.pag.duas',
    {},
    h(
      'section.larga',
      {},
      h('h1', {}, 'Escolha uma jornada'),
      h('p.sub', {}, 'Com código de verdade desde o começo. Python, Git e Web já vêm prontos para usar.'),
      h(
        'div.jornadas',
        {},
        JORNADAS.map(([l, n, d]) => {
          const q = CAMINHOS[l],
            k = q && feitas(q);
          return h(
            'button.jornada',
            { estilo: `--cor:var(--l-${l})`, disabled: !q, onclick: () => vai('Trilha', { j: l }) },
            ling(l, 56),
            h(
              'span.j-t',
              {},
              h('b', {}, n),
              h('span', {}, d),
              h('strong', {}, q ? (k ? `${k} de ${q.L.length} lições feitas` : `${q.L.length} lições prontas`) : 'Em preparação')
            )
          );
        })
      )
    ),
    h(
      'aside.estreita',
      {},
      h(
        'section',
        {},
        h('h2.rot', {}, alguma ? 'Continuar' : 'Começar'),
        h(
          'button.cont',
          { onclick: () => abreLicao(p.n) },
          h('b', {}, p.t),
          h('span', {}, `${c.nome}, lição ${p.i} de ${c.L.length}`),
          h('span.barra', {}, h('i', { estilo: `width:${(f / c.L.length) * 100}%` }))
        )
      ),
      ve('jovem') &&
        h(
          'section',
          {},
          h('h2.rot', {}, 'Ensino Médio'),
          h('p', {}, 'Seis missões curtas, cada uma com um projeto para mostrar no fim.'),
          bt('Abrir o Jovem', () => vai('Jovem'), '', 'jovem')
        ),
      ve('infantil') &&
        h(
          'section',
          {},
          h('h2.rot', {}, 'Para crianças'),
          h('p', {}, 'Um robô, uma bandeira e as primeiras ordens. Sem precisar ler código.'),
          bt('Abrir o Infantil', () => vai('Infantil'), '', 'crianca')
        ),
      h(
        'section',
        {},
        h('h2.rot', {}, 'Documentação'),
        h('p', {}, 'A documentação oficial do Python em português e guias de cada linguagem, sem internet.'),
        bt('Abrir a documentação', () => vai('Documentacao'), '', 'doc')
      ),
      h(
        'section',
        {},
        h('h2.rot', {}, 'Atalhos'),
        h(
          'dl.atalhos',
          {},
          [
            ['F5', 'Executar o código'],
            ['F1', 'Abrir a documentação'],
            ['Ctrl P', 'Ver as lições'],
            ['Ctrl K', 'Trocar o tema'],
            ['Ctrl +', 'Aumentar a interface'],
            ['F8', 'Ligar ou desligar o som']
          ].map(([a, b]) => [h('dt', {}, a), h('dd', {}, b)])
        )
      )
    )
  );
  const s = seguidos();
  return {
    el: moldura({
      caminho: [[perfil.nome ? 'Olá, ' + perfil.nome : 'Visitante']],
      acoes: [btTema()],
      rodape: [h('span', {}, 'Funciona sem internet'), s > 1 && h('span', {}, `${s} dias seguidos`)],
      corpo
    }),
    titulo: 'Início'
  };
}
