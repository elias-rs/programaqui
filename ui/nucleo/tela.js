// O celular simulado: desenha a tela que o programa em Swift ou Kotlin descreveu e devolve os toques
import { h, troca } from './h.js';
const ICONES = {
  'heart.fill': 'M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z', heart: 'M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z',
  'star.fill': 'M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z', star: 'M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z',
  'house.fill': 'M3 11l9-8 9 8v10h-6v-6H9v6H3z', house: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z',
  plus: 'M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7z', xmark: 'M6.4 5L12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4z',
  trash: 'M9 3h6l1 2h4v2H4V5h4zM6 8h12l-1 13H7z', checkmark: 'M9.5 18.5L4 13l1.6-1.6 3.9 3.9L18.4 6 20 7.6z',
  'person.fill': 'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm-9 9c0-5 4-7 9-7s9 2 9 7z', person: 'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm-9 9c0-5 4-7 9-7s9 2 9 7z',
  'gearshape.fill': 'M10 2h4l.6 2.6 2 .9 2.4-1.3 2.8 2.8-1.3 2.4.9 2L24 12l-2.6 2-.9 2 1.3 2.4-2.8 2.8-2.4-1.3-2 .9L14 22h-4l-.6-2.6-2-.9L5 19.800 2.200 17l1.300-2.400-.9-2L0 12l2.600-2 .9-2L2.200 5.600 5 2.800l2.400 1.300 2-.9zM12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z',
  magnifyingglass: 'M10 3a7 7 0 1 0 4.2 12.600l5 5 1.400-1.400-5-5A7 7 0 0 0 10 3zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10z',
  'cart.fill': 'M2 3h3l1 3h16l-2 9H8L5 5H2zM9 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm9 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  pencil: 'M16 3l5 5L8 21H3v-5z', 'phone.fill': 'M6 2l4 6-2 2c1 3 3 5 6 6l2-2 6 4c-1 3-3 4-5 4C9 21 2 14 2 7c0-2 1-4 4-5z', 'envelope.fill': 'M2 5h20l-10 8zM2 7.500l10 8 10-8V19H2z',
  circle: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 2a7 7 0 1 1 0 14 7 7 0 0 1 0-14z', 'circle.fill': 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  'checkmark.circle.fill': 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.500 14.200L6.300 12l1.500-1.500 2.700 2.700 5.700-5.700L17.700 9z',
  'bell.fill': 'M12 2a6 6 0 0 0-6 6v5l-2 4h16l-2-4V8a6 6 0 0 0-6-6zm-2 17a2 2 0 0 0 4 0z', 'sun.max.fill': 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 1h2v4h-2zm0 18h2v4h-2zM1 11h4v2H1zm18 0h4v2h-4z', 'moon.fill': 'M14 3a9 9 0 1 0 7 13A8 8 0 0 1 14 3z'
};
const icone = n => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
    p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  e.setAttribute('viewBox', '0 0 24 24');
  e.setAttribute('class', 's-ic');
  // Um ícone que não temos aparece como um quadrado, e não some
  p.setAttribute('d', ICONES[n] || 'M4 4h16v16H4zM6 6v12h12V6z');
  p.setAttribute('fill', 'currentColor');
  e.append(p);
  return e;
};
const EIXO = { leading: 'flex-start', trailing: 'flex-end', top: 'flex-start', bottom: 'flex-end', center: 'center', topLeading: 'flex-start', bottomLeading: 'flex-start', topTrailing: 'flex-end', bottomTrailing: 'flex-end' },
  VERT = { top: 'flex-start', topLeading: 'flex-start', topTrailing: 'flex-start', bottom: 'flex-end', bottomLeading: 'flex-end', bottomTrailing: 'flex-end' },
  PESO = { light: 300, regular: 400, medium: 500, semibold: 600, bold: 700, heavy: 800 },
  LADO = { leading: 'left', center: 'center', trailing: 'right' };
const cor = c => ({ primary: 'var(--s-t)', secondary: 'var(--s-t2)' })[c] || (CSS.supports('color', c) ? c : 'inherit');
// Uma peça vira um elemento. age(verbo, id, valor) avisa o programa
function peca(n, age, eixo) {
  const f = (l, x) => (l || []).map(y => peca(y, age, x)),
    toca = () => age('toca', n.id);
  let e;
  switch (n.t) {
    case 'texto': e = h('span.s-texto', {}, n.v); break;
    case 'icone': e = h('span.s-icone', {}, icone(n.v)); break;
    case 'coluna': e = h('div.s-col', {}, f(n.f, 'v')); break;
    case 'linha': e = h('div.s-lin', {}, f(n.f, 'h')); break;
    case 'camadas': e = h('div.s-cam', {}, f(n.f, 'z')); break;
    case 'rola': e = h('div.s-rola', { cls: n.lado ? 'lado' : '' }, f(n.f, n.lado ? 'h' : 'v')); break;
    case 'lista': e = h('div.s-lista', {}, f(n.f, 'v').map(x => (x.classList.contains('s-secao') ? x : h('div.s-item', {}, x)))); break;
    case 'secao': e = h('div.s-secao', {}, h('small', {}, n.v), h('div', {}, f(n.f, 'v').map(x => h('div.s-item', {}, x)))); break;
    case 'navega': e = h('div.s-navega', {}, f(n.f, 'v')); break;
    case 'cartao': e = h('div.s-cartao', {}, f(n.f, 'v')); break;
    case 'caixa': e = h('div.s-caixa', {}, f(n.f, eixo)); break;
    case 'botao': e = h('button.s-botao', { cls: 'b-' + (n.estilo || 'texto'), disabled: !!n.preso, onclick: toca }, f(n.f, 'h')); break;
    case 'campo': {
      const c = h('input', { type: n.segredo ? 'password' : 'text', value: n.v, 'aria-label': n.dica, placeholder: n.dica, autocomplete: 'off', spellcheck: 'false', 'data-campo': n.id, oninput: () => age('digita', n.id, c.value) });
      e = h('label.s-campo', {}, h('small', {}, n.dica), c);
      break;
    }
    case 'chave': e = h('label.s-chave', {}, n.v && h('span', {}, n.v), h('button', { role: 'switch', 'aria-checked': !!n.on, 'aria-label': n.v || 'Chave', onclick: () => age('liga', n.id) }, h('i'))); break;
    case 'marca': e = h('button.s-marca', { role: 'checkbox', 'aria-checked': !!n.on, 'aria-label': 'Marca', onclick: () => age('liga', n.id) }, n.on && icone('checkmark')); break;
    case 'regua': {
      const c = h('input.s-regua', { type: 'range', min: n.min, max: n.max, step: (n.max - n.min) / 100, 'aria-label': 'Régua', onchange: () => age('desliza', n.id, c.value) });
      c.value = n.v;
      e = c;
      break;
    }
    case 'passo': e = h('div.s-passo', {}, h('span', {}, n.v), h('span', {}, h('button', { 'aria-label': 'Menos', onclick: () => age('toca', n.menos) }, '−'), h('button', { 'aria-label': 'Mais', onclick: () => age('toca', n.mais) }, '+'))); break;
    case 'progresso': e = h('div.s-prog', {}, h('i', { estilo: `width:${Math.max(0, Math.min(1, n.v)) * 100}%` })); break;
    case 'risco': e = h('hr.s-risco'); break;
    case 'barra': e = h('div.s-barra', {}, f(n.f, 'h')); break;
    case 'abas': e = h('div.s-abas', {}, f(n.f, 'h')); break;
    case 'aba': e = h('button.s-aba', { 'aria-pressed': String(!!n.on), onclick: toca }, f(n.f, 'v')); break;
    case 'andaime': e = h('div.s-andaime', {}, f(n.alto), h('div.s-meio', {}, f(n.f, 'v')), h('div.s-flutua', {}, f(n.flutua)), f(n.baixo)); break;
    default: e = h('div.s-' + n.t);
  }
  const s = e.style;
  if (n.t === 'coluna') (s.alignItems = EIXO[n.al] || 'center'), (s.justifyContent = n.arr || '');
  if (n.t === 'linha') (s.alignItems = EIXO[n.al] || 'center'), (s.justifyContent = n.arr || '');
  if (n.t === 'camadas') (s.justifyItems = EIXO[n.al] || 'center'), (s.alignItems = VERT[n.al] || 'center');
  if (n.t === 'caixa' && n.al) (s.alignItems = VERT[n.al] || 'center'), (s.justifyContent = EIXO[n.al] || 'center');
  if (n.esp !== undefined) s.gap = n.esp + 'px';
  if (n.pad) s.padding = n.pad.split(' ').map(x => parseFloat(x) + 'px').join(' ');
  if (n.fundo) s.background = cor(n.fundo);
  if (n.t === 'cor') s.background = cor(n.cor);
  if (n.canto) s.borderRadius = n.canto + 'px';
  if (n.corta) s.overflow = 'hidden';
  if (n.borda) s.border = n.borda.replace(' ', 'px solid ');
  if (n.larg !== undefined) (s.width = n.larg + 'px'), (s.flex = 'none');
  if (n.alt !== undefined) (s.height = n.alt + 'px'), (s.flexShrink = 0);
  if (n.maxL) (s.width = n.parte && n.parte < 1 ? n.parte * 100 + '%' : '100%');
  if (n.maxL || n.t === 'campo' || n.t === 'regua' || n.t === 'progresso') e.classList.add('cheia');
  if (n.maxA) (s.height = '100%'), (s.flexGrow = 1);
  if (n.peso_) (s.flex = n.peso_ + ' 1 0'), (s.minWidth = 0);
  if (n.eu) s.alignSelf = EIXO[n.eu] || 'auto';
  if (n.cresce && !n.maxL && n.larg === undefined) (s.flexGrow = 1), eixo === 'v' && n.t !== 'espaco' && (s.alignSelf = 'stretch');
  if (n.frente) s.color = cor(n.frente);
  if (n.tam) s.fontSize = n.tam + 'px';
  if (n.peso) s.fontWeight = PESO[n.peso] || 400;
  if (n.ital) s.fontStyle = 'italic';
  if (n.risca) s.textDecoration = 'line-through';
  if (n.alT) (s.textAlign = LADO[n.alT]), n.t === 'texto' && (s.display = 'block');
  if (n.opac !== undefined) s.opacity = n.opac;
  if (n.sombra) s.boxShadow = `0 2px ${n.sombra * 2}px #0004`;
  if (n.tinta) s.setProperty('--s-cor', cor(n.tinta));
  if (n.id !== undefined && !['botao', 'campo', 'chave', 'marca', 'regua', 'aba'].includes(n.t)) (e.classList.add('s-toque'), e.addEventListener('click', toca));
  if (n.titulo) return h('div.s-comtitulo', {}, h('h1', {}, n.titulo), e);
  return e;
}
// sistema: 'ios' ou 'android'. aoAgir(linha) recebe a ação pronta para mandar ao programa
export function celular(sistema, aoAgir = () => {}) {
  const tela = h('div.s-tela'),
    ap = h('div.aparelho', { cls: sistema }, h('div.s-topo', { 'aria-hidden': 'true' }, h('b', {}, '9:41'), h('i')), tela, h('div.s-base', { 'aria-hidden': 'true' }, h('i')));
  const age = (v, id, x) => aoAgir(`${v} #${id}${x === undefined ? '' : '|' + x}`);
  return {
    el: ap,
    // A caixa em que a pessoa digita continua com o cursor no lugar
    mostra(n) {
      const a = document.activeElement,
        q = a && tela.contains(a) && a.dataset.campo,
        pos = q && a.selectionStart,
        rola = tela.scrollTop;
      troca(tela, peca(n, age, 'v'));
      tela.scrollTop = rola;
      const c = q && tela.querySelector(`[data-campo="${q}"]`);
      if (c) (c.focus({ preventScroll: true }), c.setSelectionRange(pos, pos));
    },
    limpa: x => troca(tela, x),
    forma: t => ap.classList.toggle('tablet', t)
  };
}
// Separa o que é tela do que é texto comum
export const MARCA = '\u0001TELA';
export function separa(txt) {
  const T = [],
    O = [];
  for (const l of txt.split('\n')) {
    if (l.startsWith(MARCA)) {
      try {
        T.push(JSON.parse(l.slice(5)));
      } catch (e) {}
    } else if (!l.startsWith('\u0001')) O.push(l);
  }
  return { telas: T, texto: O.join('\n') };
}
const NOMES = { texto: 'o texto', icone: 'o ícone', botao: 'o botão', campo: 'a caixa', chave: 'a chave', marca: 'a marca', coluna: 'a coluna', linha: 'a linha', lista: 'a lista', rola: 'a lista', cartao: 'o cartão', regua: 'a régua', passo: 'o passo', barra: 'a barra', aba: 'a aba', secao: 'a seção' },
  PROP = { tam: 'o tamanho da letra', peso: 'o peso da letra', frente: 'a cor da letra', fundo: 'o fundo', pad: 'o espaço em volta', al: 'o alinhamento', esp: 'o espaço entre as peças', maxL: 'a largura', canto: 'os cantos', preso: 'quando o botão fica desligado', estilo: 'o estilo do botão', risca: 'o texto riscado', on: 'o que está marcado', titulo: 'o título' };
const lista = (n, ver) => {
  const P = [],
    S = [];
  const anda = (x, cam) => {
    for (const k of ver) if (x[k] !== undefined) S.push([k, x[k]]);
    const sem = ['caixa', 'espaco', 'nada', 'navega'].includes(x.t),
      t = x.t === 'rola' ? 'lista' : x.t;
    if (!sem) P.push([cam, t, x.t === 'campo' ? `${x.dica}|${x.v}` : x.on !== undefined ? `${x.v || ''}|${x.on}` : x.v === undefined ? '' : String(x.v)]);
    for (const l of [x.alto, x.f, x.flutua, x.baixo]) (l || []).forEach(y => anda(y, sem ? cam : cam + '>' + t));
  };
  anda(n, '');
  return { P, S };
};
// Compara as telas da pessoa com as da solução, passo a passo
export function comparaTelas(M, C, acoes = [], ver = []) {
  let det = '',
    apar = '';
  for (let i = 0; i < C.length; i++) {
    const quando = i ? ` (depois de “${acoes[i - 1].replace(/^(\w+) ?/, (_, v) => ({ toca: 'tocar em ', digita: 'escrever em ', liga: 'mudar ', desliza: 'mover ' })[v] || v).replace('|', ': ')}”)` : '';
    if (!M[i]) {
      det = det || `A tela não respondeu${quando}. Confira os nomes dos botões e das caixas.`;
      break;
    }
    const a = lista(M[i], ver),
      b = lista(C[i], ver);
    for (let k = 0; k < Math.max(a.P.length, b.P.length) && !det; k++) {
      const x = a.P[k],
        y = b.P[k],
        d = z => `${NOMES[z[1]] || z[1]}${z[2] ? ` “${z[2].replace('|', ' ')}”` : ''}`;
      if (JSON.stringify(x) === JSON.stringify(y)) continue;
      det = !x ? `Falta ${d(y)}${quando}.` : !y ? `Sobrou ${d(x)}${quando}.` : x[1] === y[1] && x[2] === y[2] ? `${d(y)[0].toUpperCase() + d(y).slice(1)} está dentro de outra peça${quando}.` : `Esperado: ${d(y)}. Veio: ${d(x)}${quando}.`;
    }
    if (!apar && !det) {
      const k = b.S.findIndex((z, q) => JSON.stringify(z) !== JSON.stringify(a.S[q]));
      if (k >= 0 || a.S.length > b.S.length) apar = `Confira ${PROP[(b.S[k] || a.S[b.S.length])[0]] || 'a aparência'}${quando}.`;
    }
  }
  const T = [[C.length > 1 ? 'A tela faz o que foi pedido' : 'A tela tem as peças pedidas', !det, det]];
  if (ver.length) T.push(['A aparência é a pedida', !det && !apar, apar || det]);
  return T;
}
