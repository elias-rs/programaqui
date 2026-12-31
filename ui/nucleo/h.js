// Monta elementos da página. Todo texto entra como texto, nunca como HTML.
import { LING, TRACO } from './temas.js';
export function h(tag, p, ...k) {
  const [t, ...cls] = tag.split('.'),
    e = document.createElement(t || 'div');
  if (cls.length) e.className = cls.join(' ');
  if (t === 'button') e.type = 'button';
  for (const n in p || {}) {
    const v = p[n];
    if (v === undefined || v === null || (v === false && !n.startsWith('aria-'))) continue;
    if (n.startsWith('on')) e.addEventListener(n.slice(2), v);
    else if (n === 'cls') e.className = (e.className + ' ' + v).trim();
    else if (n === 'estilo') e.style.cssText = v;
    else if (n.startsWith('aria-')) e.setAttribute(n, String(v));
    else if (n in e && typeof v !== 'string') e[n] = v;
    else if (n === 'value') e.value = v;
    else e.setAttribute(n, v === true ? '' : v);
  }
  poe(e, k);
  return e;
}
export function poe(e, k) {
  for (const x of k.flat(9)) if (x !== null && x !== undefined && x !== false) e.append(x.nodeType ? x : String(x));
  return e;
}
export const troca = (e, ...k) => (e.replaceChildren(), poe(e, k));
// Só para desenhos escritos neste programa
export function desenho(s) {
  const t = document.createElement('template');
  t.innerHTML = s;
  return t.content.firstElementChild;
}
export const ic = (n, s = 20, w = 1.8) =>
  desenho(`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${TRACO[n]}"/></svg>`);
// Se a linguagem tiver `arq` em temas.js, vale o arquivo; senão, o desenho próprio
export const ling = (l, s = 18) =>
  LING[l].arq
    ? h('img.ling', { src: LING[l].arq, width: s, height: s, alt: '' })
    : desenho(`<svg class="ling" width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true">${LING[l].d}</svg>`);
export const bt = (txt, f, cls = '', icone, extra = {}) => h('button.bt', { cls, onclick: f, ...extra }, icone && ic(icone, 17, 2), txt);
