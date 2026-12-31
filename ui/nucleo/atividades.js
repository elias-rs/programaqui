// As atividades de Lógica. Cada uma devolve { el, confere() }; confere responde { ok, msg }.
import { h, ic, troca } from './h.js';
import { cena } from './cenas.js';
import { pinta } from './cores.js';
import { tabuleiro, simula, DIR, estende } from './robo.js';
import { toca } from './som.js';
// Embaralha sempre do mesmo jeito para a mesma pergunta, e nunca deixa na ordem certa
export function mistura(L, chave) {
  let s = [...chave].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const r = L.slice();
  for (let i = r.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) >>> 0;
    const j = (s >>> 8) % (i + 1);
    [r[i], r[j]] = [r[j], r[i]];
  }
  if (r.length > 1 && r.every((x, i) => x === L[i])) r.push(r.shift());
  return r;
}
const enun = t => h('h2.enun', {}, t);

function quiz([, p, ops, exp, fig], muda) {
  const L = ops.map((t, i) => ({ t, i }));
  const M = mistura(L, p + ops[0]);
  let sel = null;
  const bs = M.map(o =>
    h('button.op-b', { 'aria-pressed': 'false', onclick: () => ((sel = o), bs.forEach((b, j) => b.setAttribute('aria-pressed', M[j] === o)), muda(true)) }, o.t)
  );
  let f = null;
  if (fig) (f = cena(fig)), f.vai(0);
  return {
    el: h('div.at', {}, enun(p), f && h('div.fig', {}, f.el), h('div.ops', {}, bs)),
    confere() {
      const ok = sel.i === 0;
      bs.forEach((b, j) => b.classList.toggle('certo', ok && M[j] === sel));
      bs.forEach((b, j) => b.classList.toggle('erro', !ok && M[j] === sel));
      return { ok, msg: ok ? exp : 'Ainda não. ' + (fig ? 'Olhe o desenho com calma e tente outra.' : 'Releia a pergunta e tente outra.') };
    }
  };
}
function ordem([, p, L], muda) {
  let O = mistura(L, p);
  const ul = h('ol.ord');
  let pega = -1;
  const mv = (i, j, foco) => {
    if (j < 0 || j >= O.length || i === j) return;
    O.splice(j, 0, O.splice(i, 1)[0]);
    toca('passo');
    des();
    if (foco) {
      const b = ul.children[j].querySelectorAll('button');
      (b[foco - 1].disabled ? b[2 - foco] : b[foco - 1]).focus();
    }
  };
  function des() {
    troca(
      ul,
      O.map((t, i) =>
        h(
          'li',
          {
            onpointerdown: e => {
              if (e.target.closest('button')) return;
              pega = i;
              ul.setPointerCapture(e.pointerId);
              ul.children[i].classList.add('pega');
            }
          },
          h('span.num', {}, i + 1),
          h('span.t', {}, t),
          h('button.mini', { 'aria-label': 'Subir: ' + t.trim(), disabled: i === 0, onclick: () => mv(i, i - 1, 1) }, ic('sobe', 18, 2.2)),
          h('button.mini', { 'aria-label': 'Descer: ' + t.trim(), disabled: i === O.length - 1, onclick: () => mv(i, i + 1, 2) }, ic('desce', 18, 2.2))
        )
      )
    );
    if (pega >= 0) ul.children[pega].classList.add('pega');
  }
  ul.addEventListener('pointermove', e => {
    if (pega < 0) return;
    const j = [...ul.children].findIndex(x => {
      const r = x.getBoundingClientRect();
      return e.clientY >= r.top && e.clientY <= r.bottom;
    });
    if (j >= 0 && j !== pega) {
      const i = pega;
      pega = j;
      mv(i, j);
    }
  });
  const solta = () => ((pega = -1), [...ul.children].forEach(x => x.classList.remove('pega')));
  ul.addEventListener('pointerup', solta);
  ul.addEventListener('pointercancel', solta);
  des();
  setTimeout(() => muda(true));
  return {
    el: h('div.at', {}, enun(p), h('p.dica', {}, 'Arraste as linhas ou use as setas.'), ul),
    confere() {
      const i = O.findIndex((t, j) => t !== L[j]);
      [...ul.children].forEach((x, j) => (x.classList.toggle('certo', i < 0 || j < i), x.classList.toggle('erro', j === i)));
      return { ok: i < 0, msg: i < 0 ? 'A sequência está certa.' : i ? `Até a linha ${i} está certo. Veja o que vem depois.` : 'Comece pela primeira: o que precisa acontecer antes de tudo?' };
    }
  };
}
function sep([, p, G, L], muda) {
  const M = mistura(L, p),
    R = M.map(() => -1);
  const ls = M.map((x, i) => {
    const bs = G.map((g, k) => h('button', { 'aria-pressed': 'false', onclick: () => ((R[i] = k), bs.forEach((b, j) => b.setAttribute('aria-pressed', j === k)), li.classList.remove('erro', 'certo'), muda(R.every(r => r >= 0))) }, g));
    const li = h('li', {}, h('span.t', {}, x[0]), h('div.seg', { role: 'group', 'aria-label': x[0] }, bs));
    return li;
  });
  return {
    el: h('div.at', {}, enun(p), h('ul.sep', {}, ls)),
    confere() {
      const e = M.filter((x, i) => R[i] !== x[1]).length;
      ls.forEach((l, i) => (l.classList.toggle('erro', R[i] !== M[i][1]), l.classList.toggle('certo', R[i] === M[i][1])));
      return { ok: !e, msg: e ? (e === 1 ? 'Falta acertar uma. Ela está marcada.' : `Faltam ${e}. Elas estão marcadas.`) : 'Tudo no lugar.' };
    }
  };
}
function erro([, p, L, certo, exp], muda) {
  let sel = -1;
  const bs = L.map((t, i) => h('button.ln', { 'aria-pressed': 'false', onclick: () => ((sel = i), bs.forEach((b, j) => b.setAttribute('aria-pressed', j === i)), muda(true)) }, h('span.num', {}, i + 1), h('span', {}, pinta(t))));
  return {
    el: h('div.at', {}, enun(p), h('div.cod.clica', {}, bs)),
    confere() {
      const ok = sel === certo;
      bs.forEach((b, j) => (b.classList.toggle('certo', ok && j === sel), b.classList.toggle('erro', !ok && j === sel)));
      return { ok, msg: ok ? exp : 'Essa linha está certa. Siga o plano desde o começo e veja onde ele quebra.' };
    }
  };
}
function lac([, p, cod, R, X], muda) {
  const B = mistura(R.concat(X), p + cod),
    V = R.map(() => -1),
    casas = R.map((_, i) => h('button.casa-l', { onclick: () => ((V[i] = -1), des()) }));
  let k = 0;
  const corpo = h('div.cod', {}, cod.split('\n').map((l, i) => h('div.ln', {}, h('span.num', {}, i + 1), h('span', {}, l.split('___').flatMap((t, j) => [j ? casas[k++] : null, pinta(t)])))));
  const fichas = B.map((t, i) =>
    h('button.ficha', {
      onclick: () => {
        const v = V.indexOf(-1);
        if (v < 0) return;
        V[v] = i;
        toca('passo');
        des();
      }
    }, t)
  );
  function des() {
    casas.forEach((c, i) => {
      c.textContent = V[i] < 0 ? ' ' : B[V[i]];
      c.classList.toggle('cheia', V[i] >= 0);
      c.classList.remove('erro', 'certo');
      c.setAttribute('aria-label', V[i] < 0 ? `Espaço ${i + 1}, vazio` : `Espaço ${i + 1}: ${B[V[i]]}. Clique para tirar`);
    });
    fichas.forEach((f, i) => (f.disabled = V.includes(i)));
    muda(!V.includes(-1));
  }
  setTimeout(des);
  return {
    el: h('div.at', {}, enun(p), corpo, h('div.fichas', { role: 'group', 'aria-label': 'Peças' }, fichas), h('p.dica', {}, 'Clique em uma peça para colocar no próximo espaço. Clique no espaço para tirar.')),
    confere() {
      let e = 0;
      casas.forEach((c, i) => {
        const ok = B[V[i]] === R[i];
        e += !ok;
        c.classList.toggle('certo', ok);
        c.classList.toggle('erro', !ok);
      });
      return { ok: !e, msg: e ? 'Os espaços marcados ainda não combinam. Clique neles para tirar.' : 'Completo e funcionando.' };
    }
  };
}
// Faz as contas simples do teste de mesa, para a resposta certa nunca depender de digitação
export function traca(L) {
  const v = {};
  return L.map(l => {
    const [n, x] = l.split(' = '),
      val = t => (/^-?[\d.]+$/.test(t) ? Number(t) : t[0] === '"' ? t.slice(1, -1) : v[t]),
      m = /^(\S+) ([-+*/]) (\S+)$/.exec(x);
    v[n] = m ? { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b }[m[2]](val(m[1]), val(m[3])) : val(x);
    return { ...v };
  });
}
function mesa([, p, L, Q, N], muda) {
  const T = traca(L),
    I = [];
  const ls = L.map((l, i) =>
    h(
      'tr',
      {},
      h('td.l', {}, pinta(l)),
      N.map(n => {
        const v = T[i][n];
        if (v === undefined) return h('td', {}, '');
        if (!Q.includes(i)) return h('td', {}, h('b', {}, String(v)));
        const c = h('input', { inputmode: 'numeric', 'aria-label': `${n} depois da linha ${i + 1}`, maxlength: 8, autocomplete: 'off', oninput: () => (c.classList.remove('erro', 'certo'), muda(I.every(x => x.c.value.trim()))) });
        I.push({ c, v });
        return h('td', {}, c);
      })
    )
  );
  return {
    el: h('div.at', {}, enun(p), h('table.mesa', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Linha'), N.map(n => h('th', {}, n)))), h('tbody', {}, ls))),
    confere() {
      let e = 0;
      I.forEach(x => {
        const ok = x.c.value.trim().replace(',', '.') === String(x.v);
        e += !ok;
        x.c.classList.toggle('certo', ok);
        x.c.classList.toggle('erro', !ok);
      });
      return { ok: !e, msg: e ? 'Refaça a conta nos campos marcados. Use o valor da linha de cima.' : 'O teste de mesa bateu.' };
    }
  };
}
// max: quantidade de blocos; rep: libera a repetição
export function robo([, p, mapa, max, rep], muda, grande) {
  const t = tabuleiro(mapa, Math.min(grande ? 104 : 72, Math.floor((grande ? 460 : 400) / Math.max(mapa[0].length, mapa.length))));
  let P = [],
    dentro = null,
    rodando = false;
  const conta = () => P.reduce((a, b) => a + 1 + (b.c ? b.c.length : 0), 0);
  const prog = () => P.map(b => (b.c ? `${b.r}(${b.c.join('')})` : b.o)).join('');
  const fita = h('div.fita', { 'aria-label': 'Seu programa' }),
    cx = h('span.dica');
  const limpa = h('button.mini.larga', { onclick: () => ((P = []), (dentro = null), t.zera(), des()) }, 'Limpar'),
    volta = h('button.mini.larga', { onclick: () => tira() }, 'Apagar última');
  const tira = () => {
    if (dentro && dentro.c.length) dentro.c.pop();
    else if (dentro) (P = P.filter(b => b !== dentro)), (dentro = null);
    else P.pop();
    t.zera();
    des();
  };
  const mais = o => {
    if (rodando || conta() >= max) return;
    if (dentro) dentro.c.push(o);
    else P.push({ o });
    toca('passo');
    t.zera();
    des();
  };
  const setas = Object.entries(DIR).map(([o, d]) => h('button.seta', { onclick: () => mais(o) }, h('b', {}, d[3]), d[2]));
  const br = h('button.seta.rep', {
    onclick: () => {
      if (dentro) {
        if (!dentro.c.length) P = P.filter(b => b !== dentro);
        dentro = null;
      } else if (conta() < max) P.push((dentro = { r: 2, c: [] }));
      des();
    }
  });
  const chip = o => h('span.ch', { title: DIR[o][2], 'aria-label': DIR[o][2] }, DIR[o][3]);
  function des() {
    troca(
      fita,
      P.length ? null : h('span.dica', {}, 'Clique nas setas para montar o programa.'),
      P.map(b =>
        b.c
          ? h('span.bl', { cls: b === dentro ? 'aberto' : '' }, 'repita ', h('button', { 'aria-label': 'Menos vezes', onclick: () => ((b.r = Math.max(2, b.r - 1)), t.zera(), des()) }, '−'), h('b', {}, b.r), h('button', { 'aria-label': 'Mais vezes', onclick: () => ((b.r = Math.min(9, b.r + 1)), t.zera(), des()) }, '+'), b.c.map(chip))
          : chip(b.o)
      )
    );
    cx.textContent = `${conta()} de ${max} blocos`;
    br.replaceChildren(h('b', {}, dentro ? '✓' : '↻'), dentro ? 'Fechar' : 'Repita');
    const cheio = conta() >= max;
    setas.forEach(s => (s.disabled = cheio));
    br.disabled = cheio && !dentro;
    muda(P.some(b => b.o || b.c.length));
  }
  setTimeout(des);
  return {
    el: h('div.at', {}, enun(p), h('div.jogo', {}, t.el, h('div.painel-r', {}, h('div.setas', { role: 'group', 'aria-label': 'Ordens' }, setas, rep ? br : null), fita, h('div.linha', {}, cx, volta, limpa)))),
    rot: 'Executar',
    tecla(k) {
      const o = { ArrowRight: 'd', ArrowLeft: 'e', ArrowUp: 'c', ArrowDown: 'b' }[k];
      if (o) mais(o);
      else if (k === 'Backspace') tira();
      else return false;
      return true;
    },
    async confere() {
      rodando = true;
      t.zera();
      const r = simula(mapa, prog());
      for (const x of r.P.slice(1)) {
        await new Promise(s => setTimeout(s, estende(prog()).length > 12 ? 220 : 330));
        t.poe(x);
        toca(x.bate ? 'erro' : 'passo');
      }
      await new Promise(s => setTimeout(s, 250));
      rodando = false;
      const ok = !r.bateu && r.chegou && !r.faltam;
      return { ok, msg: ok ? 'O robô chegou!' : r.bateu ? 'O robô bateu. Veja em que ordem ele saiu do caminho.' : r.faltam ? (r.faltam === 1 ? 'Ficou uma estrela para trás.' : `Ficaram ${r.faltam} estrelas para trás.`) : 'O programa acabou antes da bandeira.' };
    }
  };
}
const TIPOS = { quiz, ordem, sep, erro, lac, mesa, robo };
export const atividade = (a, muda) => TIPOS[a[0]](a, muda);
