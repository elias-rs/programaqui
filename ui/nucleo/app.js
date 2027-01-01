import { api } from './ponte.js';
import { h, ic, troca } from './h.js';
import { maquina, perfil, ap, aplica, muda, passoEscala, tema, despeja, fecha } from './loja.js';
import { TEMAS } from './temas.js';
import { cala } from './som.js';
import Entrada from '../telas/Entrada.js';
import Inicio from '../telas/Inicio.js';
import Trilha from '../telas/Trilha.js';
import Licao from '../telas/Licao.js';
import Codigo from '../telas/Codigo.js';
import Programa from '../telas/Programa.js';
import Instala from '../telas/Instala.js';
import Git from '../telas/Git.js';
import Livre from '../telas/Livre.js';
import Aparencia from '../telas/Aparencia.js';
import Documentacao from '../telas/Documentacao.js';
import Infantil from '../telas/Infantil.js';
import Jovem from '../telas/Jovem.js';

const TELAS = { Entrada, Inicio, Trilha, Licao, Codigo, Programa, Instala, Git, Livre, Aparencia, Infantil, Jovem, Documentacao };
const onde = document.getElementById('programa');
let atual = null;
export function vai(nome, p = {}) {
  cala();
  if (atual && atual.sai) atual.sai();
  despeja();
  atual = TELAS[nome](p) || {};
  atual.nome = nome;
  atual.p = p;
  troca(onde, atual.el);
  document.title = atual.titulo ? atual.titulo + ' · Programaqui' : 'Programaqui';
  if (atual.pronta) atual.pronta();
}
// Desenha de novo a tela aberta, se ela não estiver no meio de algo
export const refaz = () => (atual.refaz ? atual.refaz() : vai(atual.nome, atual.p));

// ===== Moldura comum: barra do alto, áreas à esquerda e situação embaixo
export const marca = s => h('img', { src: s > 40 ? 'capas/marca-g.svg' : 'capas/marca.svg', width: s, height: s, alt: '' });
// Criança e jovem não veem a área um do outro. O perfil comum vê as duas
export const ve = area => !perfil || !['infantil', 'jovem'].includes(perfil.modo) || perfil.modo === area;
export function moldura({ caminho = [], acoes = [], area = '', rodape = [], corpo, cls = '' }) {
  const esc = h('span', {}, ap().escala + '%');
  const mexe = d => (passoEscala(d), (esc.textContent = ap().escala + '%'));
  const nav = (id, i, r, f) =>
    h('button', { 'aria-label': r, title: r, 'aria-current': area === id ? 'page' : null, onclick: f }, ic(i, 22));
  const somB = h(
    'button',
    { 'aria-label': 'Som', title: 'Som (F8)', 'aria-pressed': ap().som, onclick: () => somTroca() },
    ic(ap().som ? 'som' : 'mudo', 20)
  );
  somB.id = 'som';
  return h(
    'div.app',
    { cls },
    h(
      'header.topo',
      {},
      h('button.marca', { onclick: () => vai(perfil ? 'Inicio' : 'Entrada') }, marca(28), 'Programaqui'),
      h(
        'nav.cam',
        { 'aria-label': 'Você está em' },
        caminho.map((c, i) => [
          i ? h('span', { 'aria-hidden': 'true' }, '/') : null,
          c[1] ? h('button', { onclick: c[1] }, c[0]) : h('b', {}, c[0])
        ])
      ),
      h('div.acoes', {}, acoes)
    ),
    h(
      'div.meio',
      {},
      h(
        'nav.lado-n',
        { 'aria-label': 'Áreas' },
        nav('Trilha', 'licao', 'Lições (Ctrl P)', () => vai('Trilha')),
        nav('Livre', 'arq', 'Editor livre', () => vai('Livre')),
        nav('Documentacao', 'doc', 'Documentação (F1)', () => vai('Documentacao')),
        ve('infantil') && nav('Infantil', 'crianca', 'Infantil', () => vai('Infantil')),
        ve('jovem') && nav('Jovem', 'jovem', 'Jovem', () => vai('Jovem')),
        h('span.vao'),
        somB,
        nav('Aparencia', 'tema', 'Temas e escala', () => vai('Aparencia')),
        nav('Sair', 'sai', 'Trocar de perfil', async () => (await fecha(), vai('Entrada')))
      ),
      h('main.corpo', {}, corpo)
    ),
    h(
      'footer.rodape',
      {},
      rodape,
      h('span.vao'),
      h(
        'span.escala',
        { role: 'group', 'aria-label': 'Escala da interface' },
        h('button', { 'aria-label': 'Diminuir a interface', onclick: () => mexe(-1) }, '−'),
        esc,
        h('button', { 'aria-label': 'Aumentar a interface', onclick: () => mexe(1) }, '+')
      )
    )
  );
}
export const btTema = () => {
  const t = h('span', {}, tema().n);
  return h('button.bt', { title: 'Próximo tema (Ctrl K)', onclick: () => (proxTema(), (t.textContent = tema().n)) }, ic('tema', 18), t);
};
const proxTema = () => muda({ tema: TEMAS[(TEMAS.indexOf(tema()) + 1) % TEMAS.length].n });
function somTroca() {
  muda({ som: !ap().som });
  if (!ap().som) cala();
  const b = document.getElementById('som');
  if (b) (b.setAttribute('aria-pressed', ap().som), b.replaceChildren(ic(ap().som ? 'som' : 'mudo', 20)));
}

window.__fecha = () => {
  despeja().finally(() => api('fechar'));
};
document.addEventListener('contextmenu', e => /^(INPUT|TEXTAREA)$/.test(e.target.tagName) || e.preventDefault());
document.addEventListener('dragstart', e => e.preventDefault());
window.addEventListener('wheel', e => e.ctrlKey && (e.preventDefault(), Math.abs(e.deltaY) > 20 && escalaRoda(e.deltaY < 0 ? 1 : -1)), {
  passive: false
});
let tRoda = 0;
function escalaRoda(d) {
  if (Date.now() - tRoda < 250) return;
  tRoda = Date.now();
  escalaTecla(d);
}
function escalaTecla(d) {
  passoEscala(d);
  const s = document.querySelector('.escala > span');
  if (s) s.textContent = ap().escala + '%';
  if (atual.nome === 'Aparencia') refaz();
}
window.addEventListener(
  'keydown',
  e => {
    const c = (e.ctrlKey || e.metaKey) && !e.altKey,
      k = e.key.toLowerCase();
    if (e.key === 'F11') return (e.preventDefault(), api('telaCheia'));
    if (e.key === 'F1')
      return (
        e.preventDefault(),
        perfil && atual.nome !== 'Documentacao' && vai('Documentacao', { p: atual.doc, volta: [atual.nome, atual.p, atual.titulo] })
      );
    if (e.key === 'F8') return (e.preventDefault(), somTroca());
    if (c && (k === '+' || k === '=')) return (e.preventDefault(), escalaTecla(1));
    if (c && k === '-') return (e.preventDefault(), escalaTecla(-1));
    if (c && k === '0') return (e.preventDefault(), escalaTecla(0));
    if (c && k === 'k') {
      e.preventDefault();
      proxTema();
      const b = [...document.querySelectorAll('.topo .bt')].find(x => x.title.startsWith('Próximo tema'));
      if (b) b.lastChild.textContent = tema().n;
      if (atual.nome === 'Aparencia') refaz();
      return;
    }
    if (c && k === 'p') return (e.preventDefault(), perfil && vai('Trilha'));
    if (atual && atual.tecla && atual.tecla(e, c, k)) return e.preventDefault();
    // Teclas do navegador que não fazem sentido em um programa
    if (/^F(3|5|7)$/.test(e.key) || (c && /^[rfguojdhwsn]$/.test(k)) || (e.altKey && /^Arrow(Left|Right)$/.test(e.key))) e.preventDefault();
  },
  true
);
async function comeca() {
  Object.assign(maquina, await api('inicio'));
  aplica();
  await document.fonts.ready;
  vai('Entrada');
}
comeca().catch(e => {
  console.error(e);
  onde.textContent = 'O Programaqui não conseguiu abrir: ' + e.message;
});
