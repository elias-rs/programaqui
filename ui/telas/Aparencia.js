import { h, bt } from '../nucleo/h.js';
import { ap, muda, tema, ESCALAS } from '../nucleo/loja.js';
import { TEMAS } from '../nucleo/temas.js';
import { vai, moldura, refaz } from '../nucleo/app.js';
import { fala, cala } from '../nucleo/som.js';
let filtro = 0;
export default function Aparencia() {
  const a = ap(),
    t = tema();
  const seg = (rot, L, v, f) => h('div.seg.cheio', { role: 'group', 'aria-label': rot }, L.map(([n, x]) => h('button', { 'aria-pressed': x === v, onclick: () => (f(x), refaz()) }, n)));
  const linha = (tit, d, c) => h('section.opcao', {}, h('div', {}, h('b', {}, tit), h('span', {}, d)), c);
  const am = m => {
    const c = (k, s) => h('span', { estilo: 'color:' + m[k] }, s);
    return h('span.amostra', { estilo: `background:${m.editor};color:${m.tinta}` }, c('coment', '# Média'), '\n', c('chave', 'for'), ' n ', c('chave', 'in'), ' notas:\n  s += n * ', c('num', '0.5'), '\n', c('func', 'print'), '(', c('txt', "'fim'"), ', s)');
  };
  const corpo = h(
    'div.pag',
    {},
    h('h1', {}, 'Aparência e som'),
    linha('Escala da interface', 'Aumenta letras, botões e painéis juntos. Atalhos: Ctrl + e Ctrl −', seg('Escala', ESCALAS.map(x => [x + '%', x]), a.escala, x => muda({ escala: x }))),
    linha('Letra do código', 'Vale só para o editor e o terminal', seg('Letra do código', [14, 16, 18, 20, 24].map(x => [String(x), x]), a.letra, x => muda({ letra: x }))),
    linha('Voz das aulas', 'Clique para ouvir uma amostra', seg('Voz', [['Dora', 'dora'], ['Alex', 'alex'], ['Sem som', '']], a.som ? a.voz : '', x => (muda(x ? { som: true, voz: x } : { som: false }), x ? fala('01-0') : cala()))),
    h('div.et-t', {}, h('h2', {}, 'Tema'), h('div.seg.cheio', { role: 'group', 'aria-label': 'Filtro' }, ['Todos', 'Escuros', 'Claros'].map((n, i) => h('button', { 'aria-pressed': filtro === i, onclick: () => ((filtro = i), refaz()) }, n)))),
    h('div.temas', {}, TEMAS.filter(m => !filtro || m.g === ' ec'[filtro]).map(m => h('button.tema', { 'aria-pressed': m === t, onclick: () => (muda({ tema: m.n }), refaz()) }, am(m), h('span.tema-n', {}, h('b', {}, m.n), h('span.fraco', {}, m === t ? 'Em uso' : m.g === 'e' ? 'Escuro' : 'Claro')))))
  );
  return { el: moldura({ caminho: [['Início', () => vai('Inicio')], ['Aparência e som']], acoes: [bt('Pronto', () => vai('Inicio'), 'forte')], area: 'Aparencia', rodape: [h('span', {}, 'Tema: ' + t.n)], corpo }), titulo: 'Aparência' };
}
