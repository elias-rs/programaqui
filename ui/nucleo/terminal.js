// Executa o código e mostra o resultado, com entrada digitada e botão de parar.
import { h, troca } from './h.js';
import { roda, para, explica, liga } from './python.js';
export function terminal({ aoFim }) {
  const el = h('div.terminal', { role: 'log', 'aria-live': 'polite', tabindex: 0, 'aria-label': 'Terminal' });
  let vez = 0,
    ocupado = false;
  const diz = (...k) => troca(el, ...k);
  diz(h('span.fraco', {}, 'Pronto para executar.'));
  async function vai(cod, nome, entradas = [], semente = Date.now() % 100000) {
    const v = ++vez;
    ocupado = true;
    const cab = h('div.fraco', {}, '$ python ' + nome);
    if (!entradas.length) diz(cab, h('div.fraco', {}, 'Executando...'));
    const lento = setTimeout(() => v === vez && ocupado && diz(cab, h('div.fraco', {}, 'Ainda executando. Se a repetição não termina, aperte Parar.')), 4000);
    let r;
    try {
      r = await roda({ cod, entradas, semente });
    } catch (e) {
      clearTimeout(lento);
      if (v !== vez) return;
      ocupado = false;
      diz(cab, h('div.k-erro', {}, e.message === 'parado' ? 'Programa interrompido.' : 'O Python não abriu: ' + e.message));
      return aoFim({ parou: true });
    }
    clearTimeout(lento);
    if (v !== vez) return;
    if (r.falta) {
      const c = h('input.entrada', { 'aria-label': 'Resposta para o programa', autocomplete: 'off', spellcheck: 'false', onkeydown: e => e.key === 'Enter' && (e.stopPropagation(), vai(cod, nome, entradas.concat(c.value), semente)) });
      diz(cab, h('span.sai', {}, r.saida), c);
      c.focus();
      return aoFim({ espera: true });
    }
    ocupado = false;
    const x = r.erro && explica(r.erro, cod);
    diz(cab, h('div.sai', {}, r.saida), x && h('div.k-erro', {}, x.t), x && h('div.fraco', {}, x.orig), !x && h('div.fraco', {}, r.saida ? 'Programa encerrado.' : 'O programa terminou sem mostrar nada. Use print para ver um resultado.'));
    el.scrollTop = el.scrollHeight;
    aoFim({ r, erro: x, linha: r.erro && r.erro.linha });
  }
  return {
    el,
    roda: vai,
    diz,
    ocupado: () => ocupado,
    para() {
      vez++;
      ocupado = false;
      para();
      diz(h('div.k-erro', {}, 'Programa interrompido.'));
      aoFim({ parou: true });
    },
    fecha: () => {
      if (ocupado) para();
      vez++;
    },
    liga
  };
}
