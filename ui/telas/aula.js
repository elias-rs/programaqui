// A aula: cada parte tem voz, legenda e uma cena que anda junto com a fala
import { h, ic, bt, troca } from '../nucleo/h.js';
import { cena } from '../nucleo/cenas.js';
import { fala, cala, duracao } from '../nucleo/som.js';
import { ap } from '../nucleo/loja.js';
export function aula(n, partes, aoFim, rotFim) {
  const palco = h('div.palco'),
    leg = h('p.legenda', { 'aria-live': 'polite' }),
    mudo = h('p.sem-voz', { hidden: true }, 'A voz não tocou neste computador. A legenda continua valendo.'),
    pts = h('div.pontos', { role: 'group', 'aria-label': 'Partes da aula' }),
    pausa = h('button.bt.redondo'),
    ant = h('button.bt.redondo', { 'aria-label': 'Parte anterior', onclick: () => abre(i - 1) }, ic('volta', 18, 2.2)),
    prox = h('button.bt.forte', { onclick: () => (i + 1 < partes.length ? abre(i + 1) : (para(), aoFim())) });
  let i = 0,
    c = null,
    k = 0,
    t = 0,
    vez = 0,
    audio = null,
    anda = false;
  const para = sai => {
    vez++;
    if (sai !== 1 && c && c.sai) c.sai();
    clearTimeout(t);
    cala();
    anda = false;
  };
  const botao = () => {
    troca(pausa, ic(anda ? 'para' : 'roda', 17, 2.2));
    pausa.setAttribute('aria-label', anda ? 'Parar' : 'Ouvir de novo');
    pausa.title = anda ? 'Parar' : 'Ouvir de novo';
  };
  pausa.addEventListener('click', () => {
    if (!anda) return abre(i);
    para(1);
    botao();
  });
  async function abre(j) {
    if (j < 0) return;
    para();
    i = j;
    const v = vez,
      [f, s] = partes[i],
      id = String(n).padStart(2, '0') + '-' + i;
    if (c && c.sai) c.sai();
    c = cena(s);
    k = 0;
    troca(palco, c.el);
    c.vai(0);
    leg.textContent = f;
    ant.disabled = !i;
    prox.textContent = i + 1 < partes.length ? 'Próxima parte' : rotFim;
    [...pts.children].forEach((x, q) => (x.classList.toggle('foi', q < i), q === i ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current')));
    anda = true;
    botao();
    const d = (await duracao(ap().voz, id)) || f.length * 68;
    if (v !== vez) return;
    audio = await fala(id);
    if (v !== vez) return;
    mudo.hidden = !!audio || !ap().som;
    // Os passos da cena se dividem pelo tempo da fala. Cenas longas continuam depois dela
    const gasto = Math.max(700, Math.min(2600, (d * 0.92) / c.n));
    const passo = () => {
      if (v !== vez) return;
      if (++k < c.n) {
        c.vai(k);
        t = setTimeout(passo, gasto);
      } else {
        const falta = audio && !audio.ended && !audio.paused ? (audio.duration - audio.currentTime) * 1000 || 0 : 0;
        t = setTimeout(() => ((anda = false), botao()), falta + 60);
      }
    };
    t = setTimeout(passo, gasto);
  }
  partes.forEach((_, q) => pts.append(h('button', { 'aria-label': `Parte ${q + 1} de ${partes.length}`, onclick: () => abre(q) })));
  return { el: h('section.aula', { 'aria-label': 'Aula' }, h('div.quadro', {}, palco, leg, mudo), h('div.controles', {}, ant, pausa, pts, prox)), abre, para, prox: () => prox.click() };
}
