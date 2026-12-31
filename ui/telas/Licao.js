import { h, ic, bt, troca } from '../nucleo/h.js';
import { conclui } from '../nucleo/loja.js';
import { vai, moldura, btTema } from '../nucleo/app.js';
import { licao, CAMINHOS } from '../dados/trilha.js';
import { atividade } from '../nucleo/atividades.js';
import { toca } from '../nucleo/som.js';
import { aula } from './aula.js';
import { abreLicao } from './Inicio.js';
export function fim(l, nota, extra) {
  const p = l.prox,
    ver = () => vai('Trilha', { j: l.j });
  return h('section.fim', { tabindex: -1 }, h('div.selo', {}, ic('ok', 46, 3)), h('h1', {}, 'Lição concluída'), h('p.sub', {}, nota === 100 ? 'Tudo certo de primeira.' : `${nota}% de acerto de primeira.`), extra, p && h('p', {}, 'A seguir: ', h('b', {}, p.t)), h('div.linha', {}, bt('Ver a trilha', ver), bt('Refazer', () => abreLicao(l.n)), p && bt('Próxima lição', () => abreLicao(p.n), 'forte', 'seta')));
}
export default function Licao({ n }) {
  const l = licao(n),
    N = l.at.length,
    cx = h('div.licao'),
    barra = h('div.prog', { role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': N + 1 }, h('i'));
  let fase = 0,
    a = null,
    certas = 0,
    errou = false,
    ocupado = false,
    passou = false;
  const au = aula(l.voz || n, l.aula, () => abre(1), 'Praticar');
  const msg = h('p.msg', { role: 'status' }),
    b = h('button.bt.forte', { onclick: () => age() });
  const anda = () => {
    barra.firstChild.style.width = (fase / (N + 1)) * 100 + '%';
    barra.setAttribute('aria-valuenow', fase);
  };
  function abre(f) {
    fase = f;
    anda();
    if (!f) {
      troca(cx, au.el);
      return au.abre(0);
    }
    if (f > N) {
      const nota = Math.round((certas / N) * 100);
      conclui(n, nota);
      toca('fim');
      const e = fim(l, nota);
      troca(cx, e);
      return e.querySelector('.forte, .bt').focus();
    }
    errou = passou = ocupado = false;
    msg.textContent = '';
    msg.className = 'msg';
    a = atividade(l.at[f - 1], pode => !passou && !ocupado && ((b.disabled = !pode), msg.className !== 'msg' && ((msg.textContent = ''), (msg.className = 'msg'))));
    b.textContent = a.rot || 'Conferir';
    b.disabled = true;
    troca(cx, h('section.pratica', { 'aria-label': `Atividade ${f} de ${N}` }, a.el), h('div.confere', {}, msg, f === 1 && bt('Rever a aula', () => abre(0)), b));
  }
  async function age() {
    if (passou) return abre(fase + 1);
    if (ocupado || b.disabled) return;
    ocupado = b.disabled = true;
    const r = await a.confere();
    ocupado = b.disabled = false;
    msg.textContent = r.msg;
    msg.className = 'msg ' + (r.ok ? 'certo' : 'erro');
    toca(r.ok ? 'certo' : 'erro');
    if (r.ok) {
      passou = true;
      if (!errou) certas++;
      a.el.inert = true;
      b.textContent = fase < N ? 'Continuar' : 'Concluir';
      b.focus();
    } else errou = true;
  }
  const el = moldura({ caminho: [[CAMINHOS[l.j].nome, () => vai('Trilha', { j: l.j })], [`${l.i}. ${l.t}`]], acoes: [btTema(), l.doc && bt('Documentação', () => vai('Documentacao', { p: l.doc, volta: ['Licao', { n }, l.t] }), '', 'doc')], area: 'Trilha', rodape: [h('span', {}, `Lição ${l.i} de ${CAMINHOS[l.j].L.length}`), h('span', {}, l.o)], corpo: h('div.col', {}, barra, cx) });
  return {
    el,
    titulo: l.t,
    doc: l.doc,
    pronta: () => abre(0),
    sai: () => au.para(),
    tecla(e) {
      const f = document.activeElement,
        livre = !f || f === document.body || f === b || f.tagName === 'INPUT';
      if (e.key === 'Enter' && fase && fase <= N && livre && !e.repeat && f !== b) return age(), true;
      if (e.key === 'Enter' && !fase && (!f || f === document.body) && !e.repeat) return au.prox(), true;
      return fase && fase <= N && a.tecla && !passou && !ocupado && (!f || f === document.body || f.closest('.painel-r')) && a.tecla(e.key);
    }
  };
}
