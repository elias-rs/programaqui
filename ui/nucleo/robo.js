// O tabuleiro do robô: usado nas aulas, nas atividades e no Infantil.
// Mapa: r robô, x bandeira, * estrela, # parede. Ordens: d e c b; repetição: 3(db)
import { h, desenho } from './h.js';
export const DIR = { d: [1, 0, 'Direita', '→'], e: [-1, 0, 'Esquerda', '←'], c: [0, -1, 'Cima', '↑'], b: [0, 1, 'Baixo', '↓'] };
export function estende(p) {
  let r = '';
  for (let i = 0; i < p.length; i++) {
    const m = /^(\d+)\(/.exec(p.slice(i));
    if (!m) {
      r += p[i];
      continue;
    }
    let j = i + m[0].length,
      n = 1;
    for (; n; j++) n += p[j] === '(' ? 1 : p[j] === ')' ? -1 : 0;
    r += estende(p.slice(i + m[0].length, j - 1)).repeat(Number(m[1]));
    i = j - 1;
  }
  return r;
}
export function simula(mapa, prog) {
  const G = mapa.map(l => [...l]);
  let x = 0,
    y = 0;
  G.forEach((l, j) => l.forEach((c, i) => c === 'r' && ([x, y] = [i, j])));
  const P = [{ x, y }],
    pegas = new Set();
  let bateu = false;
  for (const o of estende(prog)) {
    const nx = x + DIR[o][0],
      ny = y + DIR[o][1];
    if (!G[ny] || !G[ny][nx] || G[ny][nx] === '#') {
      P.push({ x, y, bate: o });
      bateu = true;
      break;
    }
    [x, y] = [nx, ny];
    const p = { x, y };
    if (G[y][x] === '*') {
      pegas.add(y + ',' + x);
      p.pega = y + ',' + x;
    }
    P.push(p);
  }
  const total = mapa.join('').split('*').length - 1;
  return { P, bateu, chegou: G[y][x] === 'x' || !mapa.join('').includes('x'), faltam: total - pegas.size };
}
const ROBO = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 9V4" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="4.500" r="3" fill="var(--num)"/><rect x="7" y="9" width="34" height="25" rx="9" fill="currentColor"/><rect x="12" y="14" width="24" height="14" rx="6" fill="var(--editor)"/><circle cx="19" cy="21" r="2.600" fill="var(--func)"/><circle cx="29" cy="21" r="2.600" fill="var(--func)"/><path d="M13 37h22a4 4 0 0 1 0 8H13a4 4 0 0 1 0-8z" fill="currentColor" opacity=".7"/></svg>`,
  BAND = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 43V6" stroke="var(--t2)" stroke-width="4" stroke-linecap="round"/><path d="M15 8h24l-6 8.500 6 8.500H15z" fill="var(--txt)"/></svg>`,
  ESTR = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5l5.800 12 13.200 1.700-9.700 9.100L35.800 41 24 34.500 12.200 41l2.500-13.200L5 18.700 18.200 17z" fill="var(--num)"/></svg>`;
export function tabuleiro(mapa, lado = 58) {
  const c = mapa[0].length;
  const e = h('div.tab', { role: 'img', 'aria-label': descreve(mapa), estilo: `--c:${c};--n:${mapa.length};--lado:${lado}px` });
  const est = {};
  mapa.forEach((l, j) =>
    [...l].forEach((v, i) => {
      const q = h('div.casa', { cls: v === '#' ? 'muro' : '' });
      if (v === 'x') q.append(desenho(BAND));
      if (v === '*') q.append((est[j + ',' + i] = desenho(ESTR)));
      e.append(q);
    })
  );
  const r = h('div.robo', {}, desenho(ROBO));
  e.append(r);
  const poe = p => {
    r.style.transform = `translate(${p.x * 100}%, ${p.y * 100}%)`;
    r.classList.toggle('bate', !!p.bate);
    if (p.pega) est[p.pega].classList.add('foi');
  };
  const zera = () => {
    Object.values(est).forEach(x => x.classList.remove('foi'));
    poe(simula(mapa, '').P[0]);
  };
  zera();
  return { el: e, poe, zera };
}
const descreve = m => {
  const o = [];
  m.forEach((l, j) => [...l].forEach((v, i) => v !== '.' && o.push(`${{ r: 'robô', x: 'bandeira', '*': 'estrela', '#': 'parede' }[v]} na linha ${j + 1}, coluna ${i + 1}`)));
  return `Tabuleiro de ${m.length} linhas e ${m[0].length} colunas: ${o.join('; ')}`;
};
