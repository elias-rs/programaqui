// A documentação oficial do Python em português, guardada dentro do programa (doc/python)
import { h, ic, bt, troca, desenho } from '../nucleo/h.js';
import { vai, moldura, btTema } from '../nucleo/app.js';
import { D, grava } from '../nucleo/loja.js';
let indice = null;
const paginas = new Map();
const arquivo = p => `doc/python/${p.replace('/', '-')}.html`;
async function pagina(p) {
  if (!paginas.has(p)) paginas.set(p, await fetch(arquivo(p)).then(r => (r.ok ? r.text() : Promise.reject(new Error('Página não encontrada.')))));
  return paginas.get(p);
}
const simples = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Texto de cada página, para a busca. Montado uma vez, na primeira procura
let textos = null;
async function carregaTextos(T) {
  if (!textos)
    textos = Promise.all(
      T.map(async x => {
        const e = desenho(`<div>${await pagina(x.p)}</div>`);
        const t = e.textContent.replace(/\s+/g, ' ');
        return { ...x, texto: t, s0: simples(t) };
      })
    );
  return textos;
}
// Tira os sinais do modo interativo: >>> e ... marcam o que se digita, o resto é resposta
export function limpa(t) {
  const L = t.replace(/\n$/, '').split('\n');
  if (!L.some(l => /^>>> ?/.test(l))) return t.trimEnd() + '\n';
  let dentro = false;
  return (
    L.map(l => {
      if (/^>>>( |$)/.test(l)) return (dentro = true), l.slice(4);
      if (dentro && /^\.\.\.( |$)/.test(l)) return l.slice(4);
      dentro = false;
      return l.trim() ? '# ' + l : '';
    })
      .join('\n')
      .trimEnd() + '\n'
  );
}
export default function Documentacao({ p, volta } = {}) {
  const lista = h('div'),
    art = h('article.artigo'),
    rola = h('div.docs-a', { tabindex: 0, 'aria-label': 'Texto' }, art);
  let T = [],
    atual = '',
    vez = 0;
  const c = h('input', { type: 'search', placeholder: 'Procurar', 'aria-label': 'Procurar na documentação', autocomplete: 'off', oninput: () => procura() });
  function menu() {
    troca(
      lista,
      indice.map(g =>
        h(
          'section',
          {},
          h('h2.rot', {}, g.g),
          g.L.map(x => [
            h('button', { 'aria-current': x.p === atual ? 'page' : null, onclick: () => abre(x.p) }, x.t),
            x.p === atual && x.s.length < 40 ? x.s.map(([i, t]) => h('button.sub-d', { onclick: () => leva(i) }, t)) : null
          ])
        )
      )
    );
    const a = lista.querySelector('[aria-current]');
    if (a) a.scrollIntoView({ block: 'nearest' });
  }
  function leva(id) {
    const e = id && art.querySelector('#' + CSS.escape(id));
    if (!e) return (rola.scrollTop = 0);
    const alvo = /^(SECTION|DT)$/.test(e.tagName) && e.firstElementChild ? (e.tagName === 'DT' ? e : e.firstElementChild) : e;
    alvo.scrollIntoView({ block: 'start' });
    alvo.classList.add('alvo');
    setTimeout(() => alvo.classList.remove('alvo'), 1400);
  }
  async function abre(q, acha) {
    const [x, id] = q.split('#'),
      v = ++vez;
    if (x !== atual) {
      let t;
      try {
        t = await pagina(x);
      } catch (e) {
        return troca(art, h('p', {}, 'Não foi possível abrir esta página.'));
      }
      if (v !== vez) return;
      atual = D.docP = x;
      grava();
      const i = T.findIndex(y => y.p === x);
      troca(
        art,
        ...desenho(`<div>${t}</div>`).childNodes,
        h('div.vizinhas', {}, T[i - 1] ? bt(T[i - 1].t, () => abre(T[i - 1].p), '', 'volta') : h('span'), T[i + 1] ? bt(T[i + 1].t, () => abre(T[i + 1].p), '', 'seta') : null),
        h('p.credito', {}, T[i] && T[i].nosso ? 'Guia escrito para o Programaqui, com licença MIT.' : 'Documentação oficial do Python 3.14, © Python Software Foundation. Tradução da comunidade brasileira de Python. Trechos ainda sem tradução aparecem em inglês.')
      );
      art.querySelectorAll('.py').forEach(d => {
        const pre = d.querySelector('pre');
        if (pre) d.append(h('button.mini.larga', { onclick: () => vai('Livre', { abrir: 'exemplo', codigo: limpa(pre.textContent) }) }, 'Abrir no editor'));
      });
      menu();
      rola.scrollTop = 0;
    }
    if (id) leva(id);
    if (acha) {
      const a = [...art.querySelectorAll('p,li,dt,h1,h2,h3,td')].find(e => simples(e.textContent).includes(acha));
      if (a) a.scrollIntoView({ block: 'center' }), a.classList.add('alvo'), setTimeout(() => a.classList.remove('alvo'), 1600);
    }
  }
  let espera = 0;
  function procura() {
    clearTimeout(espera);
    const q = c.value.trim();
    if (q.length < 2) return menu();
    espera = setTimeout(async () => {
      const s = simples(q),
        X = await carregaTextos(T);
      if (c.value.trim() !== q) return;
      const R = [];
      X.forEach(x => {
        const tit = simples(x.t).includes(s);
        x.s.filter(y => simples(y[1]).includes(s)).slice(0, 4).forEach(y => R.push({ n: 3, x, t: y[1], id: y[0] }));
        const i = x.s0.indexOf(s);
        if (tit || i >= 0) R.push({ n: tit ? 4 : 1 + Math.min(1, x.s0.split(s).length / 60), x, t: x.t, i });
      });
      R.sort((a, b) => b.n - a.n);
      troca(
        lista,
        h('section', {}, h('h2.rot', {}, R.length ? 'Resultados' : 'Nada encontrado'), R.slice(0, 30).map(r => h('button', { onclick: () => abre(r.x.p + (r.id ? '#' + r.id : ''), r.id ? '' : s) }, r.t, h('small', {}, r.id ? r.x.t : r.i >= 0 && r.x.texto.length === r.x.s0.length ? ['…' + r.x.texto.slice(Math.max(0, r.i - 28), r.i), h('mark', {}, r.x.texto.slice(r.i, r.i + s.length)), r.x.texto.slice(r.i + s.length, r.i + 46) + '…'] : ''))))
      );
    }, 180);
  }
  // Ligações da documentação levam a outra página daqui, nunca para fora
  art.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    e.preventDefault();
    abre(a.getAttribute('href').slice(1));
  });
  return {
    el: moldura({ caminho: [volta ? [volta[2] || 'Voltar', () => vai(volta[0], volta[1])] : ['Início', () => vai('Inicio')], ['Documentação']], acoes: [btTema(), volta && bt('Voltar', () => vai(volta[0], volta[1]), 'forte', 'volta')], area: 'Documentacao', rodape: [h('span', {}, 'Python 3.14, Git e as outras linguagens, em português'), h('span', {}, 'Funciona sem internet')], corpo: h('div.docs', {}, h('nav.docs-n', { 'aria-label': 'Páginas da documentação' }, h('label.busca', {}, ic('busca', 17, 2), c), lista), rola) }),
    titulo: 'Documentação',
    async pronta() {
      indice = indice || (await fetch('doc/python/indice.json').then(r => r.json()));
      T = indice.flatMap(g => g.L);
      abre(p || D.docP || T[0].p);
    },
    tecla(e, ct, k) {
      if (ct && k === 'f') return c.focus(), c.select(), true;
    }
  };
}
