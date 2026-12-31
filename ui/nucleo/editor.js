// O editor de código: uma caixa de texto transparente sobre o código colorido.
import { h, troca } from './h.js';
import { pinta } from './cores.js';
import { ap } from './loja.js';
export function editor({ valor, modelo, muda, move }) {
  const nums = h('div.nums', { 'aria-hidden': 'true' }),
    pre = h('pre.tinta', { 'aria-hidden': 'true' }),
    ta = h('textarea', { 'aria-label': 'Código', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', wrap: 'off' }),
    faixa = h('div.faixa');
  let ruim = 0;
  ta.value = valor;
  const pos = () => {
    const a = ta.value.slice(0, ta.selectionStart).split('\n');
    return { l: a.length, c: a[a.length - 1].length + 1 };
  };
  function des() {
    const v = ta.value,
      junto = ap().ajuda && modelo && modelo.startsWith(v) && modelo !== v ? modelo.slice(v.length) : '';
    // A linha nova no fim só ocupa espaço se houver algo depois dela
    troca(pre, pinta(v), junto ? h('span.junto', {}, junto) : '', '\n');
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
  const mudou = () => {
    ruim = 0;
    des();
    muda(ta.value);
  };
  ta.addEventListener('input', mudou);
  document.addEventListener('selectionchange', () => document.activeElement === ta && cursor());
  ta.addEventListener('keydown', e => {
    const v = ta.value,
      a = ta.selectionStart,
      b = ta.selectionEnd,
      li = v.lastIndexOf('\n', a - 1) + 1;
    if (e.key === 'Tab' && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      if (a === b && !e.shiftKey) return poe(a, b, ' '.repeat(4 - ((a - li) % 4)));
      const fim = v.indexOf('\n', b - (b > a ? 1 : 0)),
        f = fim < 0 ? v.length : fim,
        t = v.slice(li, f).split('\n').map(l => (e.shiftKey ? l.replace(/^ {1,4}/, '') : '    ' + l)).join('\n');
      poe(li, f, t);
      ta.setSelectionRange(li, li + t.length);
    } else if (e.key === 'Enter' && !e.ctrlKey && !e.isComposing) {
      e.preventDefault();
      const l = v.slice(li, a),
        r = /^ */.exec(l)[0] + (/:\s*(#.*)?$/.test(l) ? '    ' : '');
      poe(a, b, '\n' + r);
    } else if (e.key === 'Backspace' && a === b && a > li && !v.slice(li, a).trim() && (a - li) % 4 === 0) {
      e.preventDefault();
      poe(a - 4, a, '');
    } else if (e.key === '/' && e.ctrlKey) {
      e.preventDefault();
      const fim = v.indexOf('\n', b),
        f = fim < 0 ? v.length : fim,
        L = v.slice(li, f).split('\n'),
        tira = L.every(l => !l.trim() || /^\s*#/.test(l)),
        t = L.map(l => (!l.trim() ? l : tira ? l.replace(/^(\s*)# ?/, '$1') : l.replace(/^(\s*)/, '$1# '))).join('\n');
      poe(li, f, t, Math.min(li + t.length, a + t.length - (f - li)));
    }
  });
  // Esc libera o Tab para navegar, para quem usa só o teclado
  ta.addEventListener('keydown', e => e.key === 'Escape' && ta.blur());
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
