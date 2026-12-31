// Colore código em Python e em português estruturado. Devolve pedaços de página, nunca HTML.
import { h } from './h.js';
const CH = new Set('False None True and as assert break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with se senão repita enquanto para cada vezes não ou e leia verdadeiro falso sempre'.split(' ')),
  FN = new Set('print input int float str len range abs max min sum round sorted list dict set tuple type enumerate zip open map filter bool any all mostre'.split(' '));
const R = /(#.*)|([fFrRbB]?(?:"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?))|(\d+(?:\.\d+)?)|([\p{L}_][\p{L}\p{N}_]*)|(\s+|[^\s\p{L}\p{N}_#"']+)/gu;
export function pinta(t) {
  const o = [];
  for (const m of t.matchAll(R)) {
    const c = m[1] ? 'coment' : m[2] ? 'txt' : m[3] ? 'num' : m[4] ? (CH.has(m[4]) ? 'chave' : FN.has(m[4]) || /^\s*\(/.test(t.slice(m.index + m[4].length)) ? 'func' : '') : '';
    o.push(c ? h('span', { cls: 'k-' + c }, m[0]) : m[0]);
  }
  return o;
}
