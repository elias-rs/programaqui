// Os desenhos animados das aulas. Cada cena devolve { el, n, vai(i) }: n passos, e vai(i) mostra o passo i.
import { h, desenho, ic, troca } from './h.js';
import { tabuleiro, simula } from './robo.js';
import { pinta } from './cores.js';
import { janela } from './janela.js';
import { roda } from './python.js';
import { prepara } from './git.js';
import { caixa } from './caixa.js';
import { historia, github } from './grafo.js';
import { celular } from './tela.js';

const passos = (L, ruim) => {
  const el = h('ol.c-passos', {}, L.map((t, i) => h('li', { cls: i === ruim ? 'ruim' : '' }, h('span.bola', {}, i + 1), t)));
  return { el, n: L.length, vai: i => [...el.children].forEach((x, j) => (x.classList.toggle('foi', j < i), x.classList.toggle('agora', j === i))) };
};
const maquina = (a, b, c) => {
  const cx = [a, b, c].map((t, i) => h('div.c-cx', { cls: i === 1 ? 'meio' : '' }, h('small', {}, ['Entrada', 'Trabalho', 'Saída'][i]), h('b', {}, t)));
  const el = h('div.c-maquina', {}, cx[0], ic('seta', 26, 2), cx[1], ic('seta', 26, 2), cx[2]);
  return { el, n: 3, vai: i => cx.forEach((x, j) => (x.classList.toggle('foi', j <= i), x.classList.toggle('agora', j === i))) };
};
const LAMP = `<svg viewBox="0 0 64 84" aria-hidden="true"><path class="vidro" d="M32 4a26 26 0 0 0-15 47c4 3 5 7 5 11h20c0-4 1-8 5-11A26 26 0 0 0 32 4z"/><path d="M23 68h18M25 75h14" stroke="var(--t2)" stroke-width="4" stroke-linecap="round"/></svg>`;
const luz = op => {
  const N = { e: 2, ou: 2, nao: 1, um: 0 }[op],
    C = N === 2 ? [[1, 1], [1, 0], [0, 1], [0, 0]] : N ? [[1], [0]] : [[1], [0], [1]],
    conta = v => (op === 'e' ? v[0] && v[1] : op === 'ou' ? v[0] || v[1] : op === 'nao' ? !v[0] : v[0]);
  const l = t => h('div.lamp', {}, desenho(LAMP), h('b'), h('small', {}, t));
  const en = N === 2 ? [l('primeira condição'), l('segunda condição')] : N ? [l('condição')] : [],
    r = l(N ? 'resultado' : 'resposta');
  const liga = (x, v) => (x.classList.toggle('on', !!v), (x.children[1].textContent = v ? 'verdadeiro' : 'falso'));
  const el = h('div.c-luz', {}, N === 2 ? [en[0], h('span.op', {}, op), en[1], h('span.op', {}, '=')] : N ? [h('span.op', {}, 'não'), en[0], h('span.op', {}, '=')] : null, r);
  return { el, n: C.length, vai: i => (en.forEach((x, j) => liga(x, C[i][j])), liga(r, conta(C[i]))) };
};
export const codigo = (L, P, py) => {
  const ls = L.map((t, i) => h('div.ln', {}, h('span.num', {}, i + 1), h('span', {}, pinta(t)))),
    vars = h('div.vars'),
    sai = h('pre.sai', { 'aria-label': 'Saída' });
  const temV = P.some(p => Object.keys(p[1] || {}).length),
    temS = P.some(p => p[2]);
  const el = h('div.c-codigo', {}, h('div.cod', {}, ls), (temV || temS) && h('div.lado', {}, temV && vars, temS && sai));
  return {
    el,
    n: Math.max(1, P.length),
    vai(i) {
      const p = P[i];
      ls.forEach((x, j) => x.classList.toggle('agora', !!p && p[0] === j));
      if (!p) return;
      const ant = (P[i - 1] || [])[1] || {};
      troca(vars, Object.entries(p[1] || {}).map(([k, v]) => h('div.var', { cls: ant[k] !== v ? 'nova' : '' }, h('small', {}, k), h('b', {}, String(v)))));
      sai.textContent = P.slice(0, i + 1).map(x => x[2]).filter(Boolean).join('\n');
    }
  };
};
// Fluxograma em SVG. dec: pergunta, sim, não. rep: pergunta e a ação que volta
const quebra = (t, max) => {
  const o = [''];
  t.split(' ').forEach(p => ((o[o.length - 1] + ' ' + p).trim().length > max && o[o.length - 1] ? o.push(p) : (o[o.length - 1] = (o[o.length - 1] + ' ' + p).trim())));
  return o;
};
const escapa = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fluxo = N => {
  const X = 250;
  let y = 8,
    s = '',
    ant = 0;
  const cam = [[], []];
  const txt = (x, y0, t, max = 20) => {
    const l = quebra(t, max);
    return l.map((q, i) => `<text x="${x}" y="${y0 + (i - (l.length - 1) / 2) * 17 + 5}">${escapa(q)}</text>`).join('');
  };
  const liga = (d, id) => (s += `<path class="fio" data-i="${id}" d="${d}"/>`);
  const cx = (x, y0, w, a, r, t, id, c = '') => (s += `<g class="no ${c}" data-i="${id}"><rect x="${x - w / 2}" y="${y0}" width="${w}" height="${a}" rx="${r}"/>${txt(x, y0 + a / 2, t, Math.floor(w / 8.6))}</g>`);
  N.forEach((n, i) => {
    const [k, t, a, b] = n;
    if (i) liga(`M${X} ${ant}V${y - 2}`, 'e' + i);
    if (k === 'dec' || k === 'rep') {
      const H = 74,
        m = y + H / 2;
      s += `<g class="no dec" data-i="${i}"><path d="M${X} ${y}L${X + 112} ${m}L${X} ${y + H}L${X - 112} ${m}z"/>${txt(X, m, t, 18)}</g>`;
      if (k === 'dec') {
        const yb = y + H + 16,
          fim = yb + 46 + 20;
        const lado = (x, q, rot, id) => {
          const dx = x < X ? -112 : 112;
          s += `<text class="rot" x="${X + dx + (dx < 0 ? -16 : 16)}" y="${m - 8}">${rot}</text>`;
          if (q) {
            liga(`M${X + dx} ${m}H${x}V${yb - 2}`, id);
            cx(x, yb, 158, 46, 9, q, id);
            liga(`M${x} ${yb + 46}V${fim}H${X}`, id + 'f');
          } else liga(`M${X + dx} ${m}H${x}V${fim}H${X}`, id);
        };
        lado(X - 160, a, 'Sim', i + 's');
        lado(X + 160, b, 'Não', i + 'n');
        cam[0].push(i, i + 's');
        cam[1].push(i, i + 'n');
        ant = fim;
        y = fim + 22;
      } else {
        s += `<text class="rot" x="${X + 128}" y="${m - 8}">Não</text><text class="rot" x="${X + 22}" y="${y + H + 15}">Sim</text>`;
        liga(`M${X + 112} ${m}H${X + 146}`, i + 'n');
        cx(X + 220, m - 26, 148, 52, 9, a, i + 'n');
        liga(`M${X + 220} ${m - 26}V${y - 12}H${X + 4}`, i + 'nf');
        cam[0].push(i, i + 'n', i, i + 'n', i);
        ant = y + H;
        y = ant + 24;
      }
    } else {
      const w = 186,
        a2 = 42;
      cx(X, y, w, a2, k === 'acao' ? 9 : 21, t, i, k);
      cam[0].push(i);
      cam[1].push(i);
      ant = y + a2;
      y = ant + 22;
    }
  });
  const temRep = N.some(n => n[0] === 'rep'),
    P = temRep || !N.some(n => n[0] === 'dec') ? cam[0] : cam[0].concat(cam[1]);
  const larg = temRep ? 560 : 500;
  const el = h('div.c-fluxo', {}, desenho(`<svg viewBox="0 0 ${larg} ${ant + 8}" role="img" aria-label="Fluxograma: ${escapa(N.map(n => n.slice(1).filter(Boolean).join(', ')).join('; '))}"><defs><marker id="pt" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--t2)"/></marker></defs>${s}</svg>`));
  return { el, n: P.length, vai: i => el.querySelectorAll('.no').forEach(g => g.classList.toggle('agora', g.dataset.i === String(P[i]))) };
};
const robo = (mapa, prog) => {
  const t = tabuleiro(mapa),
    { P } = simula(mapa, prog);
  return { el: h('div.c-robo', {}, t.el, prog && h('code', {}, escreve(prog))), n: P.length, vai: i => (i === 0 && t.zera(), t.poe(P[i])) };
};
export const escreve = p => p.replace(/[decb]/g, m => ({ d: '→', e: '←', c: '↑', b: '↓' })[m] + ' ').replace(/(\d+)\(/g, 'repita $1: ').replace(/\)/g, '').trim();
// O código e a janela dele. O desenho aparece na hora e, quando o Python fica pronto, a janela passa a funcionar
const comJanela = (L, P, jan) => {
  const c = codigo(L, P),
    lugar = h('div.c-jan'),
    foto = janela({ manda: async () => null, responde: async () => null, quieta: true });
  let viva = null,
    fora = false;
  foto.mostra({ jan: { ...jan, espera: null, avisos: [] } }, true);
  foto.para();
  foto.el.inert = true;
  lugar.append(foto.el);
  const el = h('div.c-comjan', {}, c.el, lugar);
  roda({ cod: L.join('\n') }).then(
    r => {
      if (fora || !r.jan || !r.jan.j.length) return;
      viva = janela({ manda: evs => roda({ faz: 'janela', evs }), responde: x => roda({ faz: 'responde', r: x }), quieta: false });
      troca(lugar, viva.el);
      viva.mostra(r, true);
    },
    () => {}
  );
  return { el, n: c.n, vai: c.vai, sai: () => ((fora = true), viva && viva.para()) };
};
// Comandos no terminal, com a história crescendo ao lado
const terminal = (prep, C) => {
  const t = prepara(prep),
    F = C.map(c => {
      const cam = `${t.nome}${t.ramo() ? ` (${t.ramo()})` : ''} $ `,
        s = t.faz(c),
        rep = t.p.repo && Object.keys(t.p.repo.ramos).length;
      return { cam, c, s, g: rep ? [historia(t), Object.keys(t.hub).length > 0 && t.p.repo && Object.keys(t.p.repo.remotos).length > 0 && [h('b.rot', {}, 'No GitHub'), github(t)]] : null };
    }),
    tela = h('div.terminal'),
    lado = h('div.historia'),
    tem = F.some(f => f.g);
  const el = h('div.c-term', {}, tela, tem && lado);
  return {
    el,
    n: F.length,
    vai(i) {
      troca(tela, F.slice(0, i + 1).map((f, j) => [h('div', { cls: j === i ? 'agora' : '' }, h('span.pr', {}, f.cam), h('b', {}, f.c)), f.s.map(([k, x]) => h('div', { cls: k ? 'g-' + k : '' }, x || '\u200b'))]));
      tela.scrollTop = tela.scrollHeight;
      if (tem) troca(lado, F[i].g || h('p.fraco', {}, 'Ainda sem commits.'));
    }
  };
};
// Código das outras linguagens e o que ele mostra
const prog = (L, S, l) => {
  const el = h('div.c-codigo.c-prog', { cls: L.length > 17 ? 'longo' : '' }, h('div.cod', {}, L.map((t, i) => h('div.ln', {}, h('span.num', {}, i + 1), h('span', {}, pinta(t, l)))))),
    sai = h('pre.sai', { 'aria-label': 'Saída' }),
    tem = S.length > 0;
  if (tem) el.append(h('div.lado', {}, sai));
  return { el, n: tem ? S.length + 1 : 1, vai: i => tem && (sai.textContent = S.slice(0, i).join('\n') || '\u200b') };
};
// Os arquivos de uma página e, ao lado, a página funcionando
const pagina = P => {
  const lugar = h('div.c-pag'),
    el = h('div.c-codigo.c-prog.c-web', {}, h('div.cod', {}, Object.entries(P).map(([k, t]) => [Object.keys(P).length > 1 && h('div.arq-n', {}, { html: 'index.html', css: 'estilo.css', js: 'programa.js' }[k]), t.split('\n').map(x => h('div.ln', {}, h('span', {}, pinta(x, k) )))])), lugar);
  let c = null;
  return {
    el,
    n: 1,
    vai: () => (c = c || caixa({ ...P, vivo: true }, { em: lugar })),
    sai: () => (c && c.fecha(), (c = null))
  };
};
// O código de uma tela e, ao lado, o celular com os toques acontecendo
const ROT = { toca: 'Toque em', digita: 'Escreva em', liga: 'Mude', desliza: 'Mova' };
export const conta = a => {
  const [, v, r] = /^(\w+) ?(.*)$/.exec(a),
    [q, x] = r.split('|');
  return `${ROT[v]} ${q || 'a peça'}${x === undefined ? '' : `: ${x || '(vazio)'}`}`;
};
const tela = (L, T, A, l) => {
  const c = celular(l === 'swift' ? 'ios' : 'android'),
    faz = h('p.c-toque', { 'aria-live': 'off' }),
    el = h('div.c-codigo.c-prog.c-tela', { cls: L.length > 15 ? 'longo' : '' }, h('div.cod', {}, L.map((t, i) => h('div.ln', {}, h('span.num', {}, i + 1), h('span', {}, pinta(t, l))))), h('div.lado', {}, c.el, A.length > 0 && faz));
  c.el.inert = true;
  return { el, n: T.length, vai: i => (c.mostra(T[i]), (faz.textContent = i ? conta(A[i - 1]) : '\u200b')) };
};
const TIPOS = { tela, prog, pagina, passos, maquina, luz, codigo, janela: comJanela, terminal, fluxo, robo };
export const cena = ([k, ...a]) => TIPOS[k](...a);
