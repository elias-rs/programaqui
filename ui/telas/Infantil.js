import { h, ic, bt, troca } from '../nucleo/h.js';
import { D, grava } from '../nucleo/loja.js';
import { vai, moldura } from '../nucleo/app.js';
import { FASES } from '../dados/trilha.js';
import { robo } from '../nucleo/atividades.js';
import { toca } from '../nucleo/som.js';
const NOMES = ['Primeiros passos', 'Um pouco mais longe', 'Dobrar a esquina', 'Descer a ladeira', 'A primeira estrela', 'Dar a volta no muro', 'Subir de novo', 'Zigue-zague', 'O labirinto', 'Duas estrelas', 'A mágica do repita', 'Descer repetindo', 'A escada', 'Chuva de estrelas', 'O grande caminho'];
export default function Infantil({ f } = {}) {
  const cx = h('div.pag');
  let a = null,
    b = null,
    ocupado = false,
    ganhou = false;
  const mapa = () => {
    a = null;
    troca(cx, h('h1', {}, 'Leve o robô até a bandeira'), h('p.sub', {}, 'Monte o caminho com as setas e aperte Executar.'), h('div.fases', {}, FASES.map((x, i) => h('button.fase', { cls: 'cor' + (i % 5) + (D.inf[i] ? ' feita' : ''), onclick: () => joga(i) }, h('span.n', {}, D.inf[i] ? ic('ok', 28, 3) : i + 1), NOMES[i]))));
  };
  const joga = i => {
    const [m, max, rep] = FASES[i],
      msg = h('p.msg', { role: 'status' });
    ganhou = ocupado = false;
    b = h('button.bt.forte.grande', { disabled: true, onclick: () => vaiLa() }, 'Executar');
    a = robo([0, `${i + 1}. ${NOMES[i]}`, m, max, rep], pode => !ganhou && !ocupado && (b.disabled = !pode), true);
    const vaiLa = async () => {
      if (ganhou) return i + 1 < FASES.length ? joga(i + 1) : mapa();
      if (ocupado || b.disabled) return;
      ocupado = b.disabled = true;
      const r = await a.confere();
      ocupado = b.disabled = false;
      msg.textContent = r.msg;
      msg.className = 'msg ' + (r.ok ? 'certo' : 'erro');
      toca(r.ok ? 'fim' : 'erro');
      if (r.ok) {
        ganhou = true;
        D.inf[i] = 1;
        grava();
        a.el.inert = true;
        b.textContent = i + 1 < FASES.length ? 'Próxima fase' : 'Ver o mapa';
        b.focus();
      }
    };
    troca(cx, a.el, h('div.confere', {}, msg, bt('Fases', mapa), b));
  };
  return {
    el: moldura({ caminho: [['Início', () => vai('Inicio')], ['Infantil']], area: 'Infantil', cls: 'doce', rodape: [h('span', {}, `${Object.keys(D.inf).length} de ${FASES.length} fases`)], corpo: cx }),
    titulo: 'Infantil',
    pronta: () => (f === undefined ? mapa() : joga(f)),
    tecla(e) {
      if (!a || ocupado) return;
      if (e.key === 'Enter' && document.activeElement === document.body) return b.click(), true;
      return !ganhou && a.tecla(e.key);
    }
  };
}
