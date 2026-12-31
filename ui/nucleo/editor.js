// O editor de código: uma caixa de texto transparente sobre o código colorido.
import { h, troca } from './h.js';
import { pinta } from './cores.js';
import { ap } from './loja.js';
// O pedaço da solução que vem logo depois do cursor. O resto do arquivo precisa combinar com ela
export function segue(modelo, v, a) {
  const pre = v.slice(0, a),
    resto = v.slice(a);
  if (!modelo || !modelo.startsWith(pre)) return '';
  if (!resto.trim()) return modelo === v ? '' : modelo.slice(a);
  if (resto[0] !== '\n') return '';
  const P = resto.split(/\n(?:[ \t]*(?=\n))+/).map(x => x.replace(/^\n+|\s+$/g, '')).filter(x => x.trim());
  let i = a,
    onde = -1;
  for (const p of P) {
    const k = modelo.startsWith(p, i) ? i : modelo.indexOf('\n' + p, i ? i - 1 : 0) + 1;
    if (k < 1 && k !== i) return '';
    if (onde < 0) onde = k;
    i = k + p.length;
  }
  const u = P[P.length - 1];
  if (!modelo.trimEnd().endsWith(u)) return '';
  if (P.length === 1) onde = modelo.trimEnd().length - u.length;
  return modelo.slice(a, Math.max(a, onde)).trimEnd();
}
const VAZIAS = /^(area|base|br|col|hr|img|input|link|meta)$/i;
export function editor({ valor, modelo, muda, move, ling = 'py', passo = 4 }) {
  const nums = h('div.nums', { 'aria-hidden': 'true' }),
    pre = h('pre.tinta', { 'aria-hidden': 'true' }),
    ta = h('textarea', { 'aria-label': 'Código', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', wrap: 'off' }),
    faixa = h('div.faixa');
  let ruim = 0,
    fantasma = '';
  const quer = () => (ap().ajuda && ta.selectionStart === ta.selectionEnd ? segue(modelo, ta.value, ta.selectionStart) : '');
  ta.value = valor;
  const pos = () => {
    const a = ta.value.slice(0, ta.selectionStart).split('\n');
    return { l: a.length, c: a[a.length - 1].length + 1 };
  };
  function des() {
    const v = ta.value,
      a = ta.selectionStart,
      junto = (fantasma = quer());
    // A linha nova no fim só ocupa espaço se houver algo depois dela
    junto ? troca(pre, pinta(v.slice(0, a), ling), h('span.junto', {}, junto), pinta(v.slice(a), ling), '\n') : troca(pre, pinta(v, ling), '\n');
    const n = (v + junto).split('\n').length;
    troca(nums, Array.from({ length: n }, (_, i) => h('div', { cls: i + 1 === ruim ? 'ruim' : '' }, i + 1)));
    cursor();
  }
  function cursor() {
    const p = pos();
    faixa.style.setProperty('--l', p.l - 1);
    [...nums.children].forEach((x, i) => x.classList.toggle('agora', i + 1 === p.l));
    move && move(p);
  }
  // Troca um trecho mantendo o desfazer do sistema quando ele existe
  function poe(ini, fim, txt, cur) {
    const quer = ta.value.slice(0, ini) + txt + ta.value.slice(fim);
    ta.setSelectionRange(ini, fim);
    document.execCommand(txt ? 'insertText' : 'delete', false, txt);
    // O WebKitGTK às vezes ignora a quebra de linha: aí o texto é trocado direto
    if (ta.value !== quer) {
      ta.value = quer;
      ta.setSelectionRange(ini + txt.length, ini + txt.length);
    }
    if (cur !== undefined) ta.setSelectionRange(cur, cur);
    mudou();
  }
  // A linha abre um bloco?
  const abre = l => (ling === 'py' ? /:\s*(#.*)?$/.test(l) : ling === 'html' ? (m => m && !VAZIAS.test(m[1]))(/^\s*<(\w+)[^>]*>$/.exec(l)) : /[{([]\s*$/.test(l));
  const mudou = () => {
    ruim = 0;
    des();
    muda(ta.value);
  };
  ta.addEventListener('input', mudou);
  document.addEventListener('selectionchange', () => document.activeElement === ta && (quer() !== fantasma ? des() : cursor()));
  ta.addEventListener('keydown', e => {
    const v = ta.value,
      a = ta.selectionStart,
      b = ta.selectionEnd,
      li = v.lastIndexOf('\n', a - 1) + 1;
    if (e.key === 'Tab' && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      if (a === b && !e.shiftKey) return poe(a, b, ' '.repeat(passo - ((a - li) % passo)));
      const fim = v.indexOf('\n', b - (b > a ? 1 : 0)),
        f = fim < 0 ? v.length : fim,
        t = v.slice(li, f).split('\n').map(l => (e.shiftKey ? l.replace(passo === 2 ? /^ {1,2}/ : /^ {1,4}/, '') : ' '.repeat(passo) + l)).join('\n');
      poe(li, f, t);
      ta.setSelectionRange(li, li + t.length);
    } else if (e.key === 'Enter' && !e.ctrlKey && !e.isComposing) {
      e.preventDefault();
      const l = v.slice(li, a),
        g = a === b && /^\n( *)/.exec(quer()),
        // Com a solução à vista, o recuo é o dela
        r = g ? g[1] : /^ */.exec(l)[0] + (abre(l) ? ' '.repeat(passo) : '');
      poe(a, b, '\n' + r);
    } else if (e.key === 'Backspace' && a === b && a > li && !v.slice(li, a).trim() && (a - li) % passo === 0) {
      e.preventDefault();
      poe(a - passo, a, '');
    } else if (ling !== 'py' && a === b && a - li >= passo && !e.ctrlKey && !e.altKey && !fantasma.startsWith(e.key) && (/^[})\]]$/.test(e.key) ? !v.slice(li, a).trim() : ling === 'html' && e.key === '/' && /^ +<$/.test(v.slice(li, a)))) {
      // Fechar o bloco volta um recuo
      e.preventDefault();
      const f = v.slice(li + passo, a) + e.key;
      poe(li, a, f);
    } else if (e.key === '/' && e.ctrlKey && ling !== 'html' && ling !== 'css') {
      e.preventDefault();
      const fim = v.indexOf('\n', b),
        f = fim < 0 ? v.length : fim,
        L = v.slice(li, f).split('\n'),
        cm = ling === 'py' ? '#' : '//',
        tira = L.every(l => !l.trim() || l.trim().startsWith(cm)),
        t = L.map(l => (!l.trim() ? l : tira ? l.replace(ling === 'py' ? /^(\s*)# ?/ : /^(\s*)\/\/ ?/, '$1') : l.replace(/^(\s*)/, `$1${cm} `))).join('\n');
      poe(li, f, t, Math.min(li + t.length, a + t.length - (f - li)));
    }
  });
  // Esc libera o Tab para navegar, para quem usa só o teclado
  ta.addEventListener('keydown', e => e.key === 'Escape' && ta.blur());
  // Em um código com moldura, o cursor começa no lugar vazio
  if (modelo && valor.trim())
    for (const m of valor.matchAll(/(^|\n)([ \t]*)(?=\n)/g)) {
      const p = m.index + m[0].length,
        s = segue(modelo, valor, p);
      if (!s || s[0] === '\n') continue;
      ta.setSelectionRange(p, p);
      break;
    }
  des();
  return {
    el: h('div.editor', {}, nums, h('div.folha', {}, faixa, pre, ta)),
    foco: () => ta.focus({ preventScroll: true }),
    valor: () => ta.value,
    poe: v => ((ta.value = v), mudou()),
    refaz: des,
    marca: n => ((ruim = n), des())
  };
}
