// Executa o código e mostra o resultado: texto, perguntas, arquivos criados e janelas.
import { h, troca, ic } from './h.js';
import { roda, para, explica, liga } from './python.js';
import { janela } from './janela.js';
import { cala, tocaDados } from './som.js';
// vista: onde a janela do programa aparece. arquivos(): os outros arquivos do projeto
export function terminal({ aoFim, vista, arquivos = () => ({}), aoCriar }) {
  const el = h('div.terminal', { role: 'log', 'aria-live': 'polite', tabindex: 0, 'aria-label': 'Terminal' });
  let vez = 0,
    ocupado = false,
    jan = null;
  const diz = (...k) => troca(el, ...k);
  const fechaVista = () => {
    if (jan) jan.para();
    jan = null;
    if (vista) (troca(vista), (vista.hidden = true));
  };
  diz(h('span.fraco', {}, 'Pronto para executar.'));
  const criados = N =>
    Object.entries(N || {}).map(([n, t]) => {
      const som = t.startsWith('som:'),
        x = h('pre.sai', { hidden: true }, som ? '' : t);
      return h('div.criado', {}, h('span.fraco', {}, 'Arquivo criado: '), h('b', {}, n), ' ', som ? h('button.elo', { onclick: () => (cala(), tocaDados(t.slice(4))) }, 'Ouvir') : h('button.elo', { onclick: e => ((x.hidden = !x.hidden), (e.target.textContent = x.hidden ? 'Ver' : 'Esconder')) }, 'Ver'), x);
    });
  async function vai(cod, nome, entradas = [], semente = Date.now() % 100000) {
    const v = ++vez;
    fechaVista();
    ocupado = true;
    const cab = h('div.fraco', {}, '$ python ' + nome);
    if (!entradas.length) diz(cab, h('div.fraco', {}, 'Executando...'));
    const lento = setTimeout(() => v === vez && ocupado && diz(cab, h('div.fraco', {}, 'Ainda executando. Se a repetição não termina, aperte Parar.')), 4000);
    let r;
    try {
      r = await roda({ cod, entradas, semente, arquivos: arquivos() });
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
    const mostra = q => {
      const x = q.erro && explica(q.erro, cod),
        aberta = jan && q.jan && q.jan.j.length;
      if (q.novos && aoCriar) aoCriar(q.novos);
      diz(cab, h('div.sai', {}, q.saida), x && h('div.k-erro', {}, x.t), x && h('div.fraco', {}, x.orig), criados(q.novos), !x && h('div.fraco', {}, aberta ? 'A janela está aberta. Feche a janela ou aperte Parar para encerrar.' : q.saida || q.jan || jan ? 'Programa encerrado.' : 'O programa terminou sem mostrar nada. Use print para ver um resultado.'));
      el.scrollTop = el.scrollHeight;
      return x;
    };
    if ((r.jan && r.jan.j.length) || r.pergunta) {
      let ult = r,
        fim = false;
      const chega = q => {
        if (v !== vez) return null;
        const fechou = !q.pergunta && (!q.jan || (!q.jan.j.length && !q.jan.avisos.length));
        if (q.saida !== ult.saida || q.erro || fechou || q.novos) ((ult = { ...ult, ...q }), mostra(ult));
        if (!fim && (q.erro || fechou)) {
          fim = true;
          ocupado = false;
          if (fechou && !q.erro) fechaVista();
          aoFim({ janela: true, fechou: true, linha: q.erro && q.erro.linha });
        }
        return q;
      };
      jan = janela({ manda: evs => roda({ faz: 'janela', evs }).then(chega), responde: x => roda({ faz: 'responde', r: x }).then(chega) });
      vista.hidden = false;
      troca(vista, h('div.term-t', {}, 'Janela'), jan.el);
      jan.mostra(r, true);
      const x = mostra(r);
      if (r.erro) ocupado = false;
      aoFim({ r, erro: x, linha: r.erro && r.erro.linha, janela: !r.erro });
      return jan.foca();
    }
    ocupado = false;
    const x = mostra(r);
    aoFim({ r, erro: x, linha: r.erro && r.erro.linha });
  }
  return {
    el,
    roda: vai,
    diz,
    ocupado: () => ocupado,
    // Enquanto a conferência trabalha, o botão Parar também vale
    trabalha: on => (ocupado = on),
    para() {
      vez++;
      ocupado = false;
      if (jan) fechaVista();
      else para();
      diz(h('div.k-erro', {}, 'Programa interrompido.'));
      aoFim({ parou: true });
    },
    fecha: () => {
      if (ocupado && !jan) para();
      fechaVista();
      vez++;
    },
    liga
  };
}
