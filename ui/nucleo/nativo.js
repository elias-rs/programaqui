// O terminal das linguagens instaladas no computador e do JavaScript das lições de Web.
// Tem o mesmo jeito de usar do terminal do Python.
import { h, troca } from './h.js';
import { api } from './ponte.js';
import { explica, enxuga, quebrou, falta, nomeL } from './linguas.js';
import { caixa } from './caixa.js';
import { separa } from './tela.js';
let vezes = 0;
let ouvinte = null;
window.__programa = ([n, t, fim]) => ouvinte && ouvinte(n, t, fim);
const MANDA = { java: 'javac Main.java', kt: 'kotlinc Main.kt', cs: 'dotnet build', swift: 'swiftc main.swift', rs: 'rustc main.rs', node: 'node programa.mjs' };
export const junta = r => [r.erro, r.saida].filter(Boolean).join('\n').trim();
// aoTela recebe cada tela desenhada por um programa em SwiftUI ou Compose
export function nativo({ l, aoFim, arquivos = () => ({}), aoFaltar, aoTela }) {
  const el = h('div.terminal', { role: 'log', 'aria-live': 'polite', tabindex: 0, 'aria-label': 'Terminal' });
  let vez = 0,
    ocupado = false,
    cx = null;
  const diz = (...k) => troca(el, ...k);
  diz(h('span.fraco', {}, 'Pronto para executar.'));
  const mostraErro = (x, txt, onde) => [h('div.k-erro', {}, (x.linha ? `Linha ${x.linha}: ` : '') + (x.t || (onde === 'compila' ? 'o compilador recusou o código. Leia a mensagem dele abaixo.' : 'o programa parou com um erro. Leia a mensagem abaixo.')).replace(/^./, c => (x.linha ? c : c.toUpperCase()))), h('div.fraco.cru', {}, txt.split('\n').slice(0, 24).join('\n'))];
  async function vai(cod, nome) {
    const v = ++vez,
      cab = h('div.fraco', {}, '$ ' + (MANDA[l] || 'node ' + nome));
    ocupado = true;
    diz(cab, h('div.fraco', {}, l === 'node' ? 'Abrindo...' : 'Compilando...'));
    const lento = setTimeout(() => v === vez && ocupado && diz(cab, h('div.fraco', {}, aoTela ? 'Ainda compilando. Na primeira vez, o celular simulado também é preparado, e isso pode levar mais de um minuto.' : 'Ainda compilando. A primeira vez demora mais.')), 6000);
    let r;
    try {
      r = await api('compila', { ling: l, cod, extras: Object.entries(arquivos()) });
    } catch (e) {
      clearTimeout(lento);
      if (v !== vez) return;
      ocupado = false;
      if (falta(e)) {
        diz(cab, h('div.k-erro', {}, `O ${nomeL(l)} ainda não está instalado, ou não foi encontrado.`), aoFaltar && h('button.bt.forte', { onclick: aoFaltar }, 'Ver como instalar'));
        return aoFim({ falta: true });
      }
      diz(cab, h('div.k-erro', {}, e.message));
      return aoFim({ parou: true });
    }
    clearTimeout(lento);
    if (v !== vez) return;
    if (!r.ok) {
      ocupado = false;
      const t = enxuga(l, junta(r)),
        x = r.tempo ? { linha: 0, t: 'a compilação passou do tempo. Tente de novo.' } : explica(l, t);
      diz(cab, mostraErro(x, t, 'compila'));
      return aoFim({ r: { erro: true }, linha: x.linha });
    }
    // Agora o programa abre de verdade, e a pessoa conversa com ele
    const sai = h('span.sai'),
      c = h('input.entrada', { 'aria-label': 'Resposta para o programa', autocomplete: 'off', spellcheck: 'false', hidden: true }),
      n = ++vezes;
    let txt = '',
      resto = '',
      desenhou = false;
    const poe = t => {
      if (aoTela) {
        // Só linhas inteiras: uma tela pode chegar partida
        const i = (resto + t).lastIndexOf('\n') + 1,
          s = separa((resto + t).slice(0, i));
        resto = (resto + t).slice(i);
        t = s.texto;
        if (s.telas.length) {
          aoTela(s.telas[s.telas.length - 1]);
          if (!desenhou) (desenhou = true), aoFim({ espera: true, tela: true });
        }
        if (!t) return;
      }
      txt += t;
      sai.append(t);
      el.scrollTop = el.scrollHeight;
    };
    c.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      e.stopPropagation();
      const t = c.value;
      c.value = '';
      sai.append(h('b', {}, t + '\n'));
      api('responde', { texto: t }).catch(() => {});
    });
    diz(cab, l !== 'node' && h('div.fraco', {}, aoTela ? 'Compilado. A sua tela está no celular ao lado.' : 'Compilado. Executando:'), sai, c);
    const mostraCaixa = setTimeout(() => {
      if (v !== vez || !ocupado || aoTela) return;
      c.hidden = false;
      c.focus();
      aoFim({ espera: true });
    }, 350);
    ouvinte = (m, t, fim) => {
      if (m !== n || v !== vez) return;
      if (t) poe(t);
      if (fim === null) return;
      clearTimeout(mostraCaixa);
      ouvinte = null;
      ocupado = false;
      c.remove();
      if (fim) {
        el.append(h('div.fraco', {}, txt.trim() ? 'Programa encerrado.' : 'O programa terminou sem mostrar nada.'));
        el.scrollTop = el.scrollHeight;
        return aoFim({ r: {} });
      }
      const x = quebrou(l, txt),
        y = l === 'node' && !x.t ? explica('node', (/^\w*Error: .*/m.exec(txt) || [txt])[0]) : x;
      el.append(h('div.k-erro', {}, (x.linha ? `Linha ${x.linha}: ` : '') + (y.t || 'o programa parou com um erro.')));
      el.scrollTop = el.scrollHeight;
      aoFim({ r: { erro: true }, linha: x.linha });
    };
    try {
      await api('abre', { ling: l, n });
    } catch (e) {
      clearTimeout(mostraCaixa);
      ocupado = false;
      diz(cab, h('div.k-erro', {}, e.message));
      aoFim({ parou: true });
    }
  }
  // JavaScript das lições de Web: roda na caixa. Cada resposta faz o programa recomeçar com ela já dada
  async function js(cod, nome, entradas = [], semente = Date.now() % 9999) {
    const v = ++vez,
      cab = h('div.fraco', {}, '$ ' + nome),
      sai = h('div.sai');
    ocupado = true;
    diz(cab, sai);
    cx = caixa({ js: cod, entradas, semente, vivo: true }, { aoDizer: d => v === vez && d.log && (sai.append(d.log), (el.scrollTop = el.scrollHeight)) });
    let r;
    try {
      r = await cx.resposta;
    } catch (e) {
      if (v !== vez) return;
      ocupado = false;
      diz(cab, h('div.k-erro', {}, e.message));
      return aoFim({ parou: true });
    }
    if (v !== vez) return;
    if (r.falta !== undefined) {
      cx.fecha();
      const c = h('input.entrada', { 'aria-label': 'Resposta para o programa', autocomplete: 'off', spellcheck: 'false', onkeydown: e => e.key === 'Enter' && (e.stopPropagation(), js(cod, nome, entradas.concat(c.value), semente)) });
      diz(cab, h('span.sai', {}, r.saida + r.falta), c);
      c.focus();
      return aoFim({ espera: true });
    }
    ocupado = false;
    if (r.erro) {
      const x = explica('js', r.erro.msg);
      el.append(...mostraErro({ linha: r.erro.linha, t: x.t }, r.erro.msg));
      return aoFim({ r: { erro: true }, linha: r.erro.linha });
    }
    el.append(h('div.fraco', {}, r.saida ? 'Programa encerrado.' : 'O programa terminou sem mostrar nada. Use console.log para ver um resultado.'));
    aoFim({ r });
  }
  const solta = () => {
    vez++;
    ocupado = false;
    if (cx) cx.fecha();
    cx = null;
    if (l !== 'js') api('para').catch(() => {});
  };
  return {
    el,
    roda: l === 'js' ? js : vai,
    diz,
    ocupado: () => ocupado,
    para() {
      solta();
      el.append(h('div.k-erro', {}, 'Programa interrompido.'));
      aoFim({ parou: true });
    },
    fecha: solta
  };
}
