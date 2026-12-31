// O desenho da história do Git: um ponto por commit, uma coluna por ramo que andou ao lado.
import { h, desenho, troca } from './h.js';
const CORES = ['var(--forte)', 'var(--num)', 'var(--txt)', 'var(--chave)', 'var(--func)'];
const A = 46,
  L = 22;
export function historia(t, pasta = t.aqui) {
  const r = t.pastas[pasta] && t.pastas[pasta].repo;
  if (!r) return h('p.fraco', {}, 'Ainda não há repositório nesta pasta.');
  const cab = r.ramo ? r.ramos[r.ramo] : r.solto,
    todos = new Set();
  [...Object.values(r.ramos), ...Object.values(r.rastro), ...Object.values(r.tags), cab, r.merge && r.merge.id].filter(Boolean).forEach(x => t.pais(x).forEach(y => todos.add(y)));
  const C = [...todos].sort((a, b) => t.obj[b].k - t.obj[a].k);
  if (!C.length) return h('p.fraco', {}, `Repositório pronto, no ramo ${r.ramo}. Falta o primeiro commit.`);
  const vias = [],
    pos = new Map();
  let maior = 0;
  C.forEach((id, y) => {
    let v = vias.indexOf(id);
    if (v < 0) (v = vias.indexOf(null)) < 0 && (v = vias.length);
    vias[v] = id;
    pos.set(id, [v, y]);
    vias.forEach((x, i) => x === id && (vias[i] = null));
    const p = t.obj[id].pais;
    if (p[0] && !vias.includes(p[0])) vias[v] = p[0];
    else if (p[0] && vias.indexOf(p[0]) > v) (vias[vias.indexOf(p[0])] = null), (vias[v] = p[0]);
    if (p[1] && !vias.includes(p[1])) {
      const i = vias.indexOf(null);
      vias[i < 0 ? vias.length : i] = p[1];
    }
    maior = Math.max(maior, vias.length);
  });
  const X = v => 14 + v * L,
    Y = y => 22 + y * A;
  let s = '';
  for (const id of C) {
    const [v, y] = pos.get(id);
    t.obj[id].pais.forEach(p => {
      const [a, b] = pos.get(p),
        c = CORES[Math.max(a, v) % 5];
      s += a === v ? `<path d="M${X(v)} ${Y(y)}V${Y(b)}" stroke="${c}"/>` : a > v ? `<path d="M${X(v)} ${Y(y)}C${X(v)} ${Y(y) + 26} ${X(a)} ${Y(y) + 10} ${X(a)} ${Y(y) + 34}V${Y(b)}" stroke="${c}"/>` : `<path d="M${X(v)} ${Y(y)}V${Y(b) - 34}C${X(v)} ${Y(b) - 10} ${X(a)} ${Y(b) - 26} ${X(a)} ${Y(b)}" stroke="${c}"/>`;
    });
  }
  for (const id of C) {
    const [v, y] = pos.get(id);
    s += `<circle cx="${X(v)}" cy="${Y(y)}" r="${id === cab ? 8 : 6}" fill="${id === cab ? 'var(--forte)' : 'var(--editor)'}" stroke="${CORES[v % 5]}"/>`;
  }
  const w = X(maior - 1) + 14;
  const svg = desenho(`<svg width="${w}" height="${C.length * A}" fill="none" stroke-width="3" aria-hidden="true">${s}</svg>`);
  return h(
    'div.grafo',
    {},
    svg,
    h(
      'ol',
      {},
      C.map(id => {
        const N = [];
        Object.entries(r.ramos).forEach(([k, x]) => x === id && N.push(h('span.et', { cls: k === r.ramo ? 'cab' : '' }, k)));
        if (!r.ramo && id === cab) N.push(h('span.et.cab', {}, 'você está aqui'));
        Object.entries(r.rastro).forEach(([k, x]) => x === id && N.push(h('span.et.rem', {}, k)));
        Object.entries(r.tags).forEach(([k, x]) => x === id && N.push(h('span.et.tag', {}, k)));
        return h('li', {}, h('span', {}, t.obj[id].msg.split('\n')[0]), h('small', {}, h('code', {}, id.slice(0, 7)), N));
      })
    )
  );
}
// Os três lugares do Git: pasta, preparação e história
export function lugares(t) {
  const el = h('div.lugares'),
    p = t.p;
  const arq = (n, c, d) => h('li', { cls: c }, n, h('small', {}, d));
  if (p.repo) {
    const s = t.situacao(),
      guardados = Object.keys(p.arq).filter(f => ![...s.prep, ...s.mud].some(x => x[1] === f) && !s.novos.includes(f) && !s.conf.includes(f) && !t.ignorado(f)).length;
    troca(
      el,
      h('section', {}, h('h3', {}, 'Pasta'), h('ul', {}, s.conf.map(f => arq(f, 'r', 'conflito')), s.novos.map(f => arq(f, 'r', 'novo')), s.mud.map(([k, f]) => arq(f, 'r', k === 'removido' ? 'apagado' : 'mudou')), !s.conf.length && !s.novos.length && !s.mud.length && h('li.fraco', {}, guardados ? 'Tudo guardado' : 'Vazia'))),
      h('section', {}, h('h3', {}, 'Preparação'), h('ul', {}, s.prep.map(([k, f]) => arq(f, 'v', k === 'removido' ? 'sai' : 'entra')), !s.prep.length && h('li.fraco', {}, 'Nada preparado')))
    );
    if (r_stash(p)) el.append(h('section', {}, h('h3', {}, 'Gaveta (stash)'), h('ul', {}, p.repo.stash.map(x => h('li', {}, x.msg)))));
  }
  return el;
}
const r_stash = p => p.repo && p.repo.stash.length;
export function github(t) {
  const U = Object.entries(t.hub).filter(([, x]) => x);
  return U.map(([u, x]) =>
    h('div.hub', {}, h('b', {}, u.replace('https://', '')), h('ul', {}, Object.entries(x.ramos).map(([k, id]) => h('li', {}, h('span.et', {}, k), ' ', t.obj[id].msg.split('\n')[0])), Object.keys(x.tags).map(k => h('li', {}, h('span.et.tag', {}, k))), !Object.keys(x.ramos).length && h('li.fraco', {}, 'Vazio')))
  );
}
