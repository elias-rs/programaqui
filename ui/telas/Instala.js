// A lição de instalação: passos para o Windows e para o Linux, e a conferência no fim
import { h, bt, ic, troca, ling } from '../nucleo/h.js';
import { conclui, D } from '../nucleo/loja.js';
import { vai, moldura, btTema } from '../nucleo/app.js';
import { licao, CAMINHOS } from '../dados/trilha.js';
import { LINGUAS } from '../dados/instala.js';
import { instalada } from '../nucleo/linguas.js';
import { api } from '../nucleo/ponte.js';
import { toca } from '../nucleo/som.js';
import { aula } from './aula.js';
import { pronto } from './Codigo.js';
import { abreLicao } from './Inicio.js';
export default function Instala({ n, direto }) {
  const l = licao(n),
    k = l.j === 'web' ? 'node' : l.j,
    I = LINGUAS[k],
    col = h('div.col');
  let vivo = true,
    sis = /Windows/.test(navigator.userAgent) ? 'w' : 'l',
    ocupado = false;
  const passos = h('ol.instala-p'),
    aviso = h('p.fraco', { role: 'status' }),
    itens = h('ul.testes'),
    res = h('div.resultado', { role: 'status' });
  async function copia(t, b) {
    let ok = true;
    try {
      await navigator.clipboard.writeText(t);
    } catch (e) {
      // Sem permissão para a área de transferência: copia do jeito antigo
      const x = h('textarea', { value: t, estilo: 'position:fixed;opacity:0' });
      document.body.append(x);
      x.select();
      ok = document.execCommand('copy');
      x.remove();
    }
    b.textContent = ok ? 'Copiado' : 'Selecione e copie';
    setTimeout(() => (b.textContent = 'Copiar'), 1600);
  }
  const seg = h('div.seg', { role: 'group', 'aria-label': 'Sistema' }, [['w', 'Windows'], ['l', 'Linux']].map(([s, t]) => h('button', { 'data-s': s, onclick: () => ((sis = s), des()) }, t)));
  const manual = h('details.manual');
  function des() {
    [...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.s === sis)));
    troca(passos, I[sis].map(([t, cmd, obs]) => h('li', {}, h('span', {}, t), cmd && h('div.comando', {}, h('code', {}, cmd), h('button.mini.larga', { onclick: e => copia(cmd, e.target) }, 'Copiar')), obs && h('small', {}, obs))));
    const m = I[sis + 'm'];
    manual.hidden = !m;
    troca(manual, m && [h('summary', {}, 'Prefiro instalar sem comandos'), h('ol.instala-p', {}, m.map(t => h('li', {}, h('span', {}, t))))]);
  }
  des();
  const PEDE = [[`O ${I.nome} responde neste computador`, null]];
  const poe = T => troca(itens, T.map(([t, ok, d]) => h('li', { cls: ok === null ? '' : ok ? 'certo' : 'falta' }, h('span.bola'), h('span', {}, t, d && h('small', {}, d)))));
  poe(PEDE);
  const bC = bt('Conferir instalação', () => confere(), 'forte', 'ok');
  async function confere(quieto) {
    if (ocupado) return;
    ocupado = bC.disabled = true;
    aviso.textContent = 'Procurando...';
    let P;
    try {
      P = await instalada(k, true);
    } catch (e) {
      P = [];
      aviso.textContent = e.message;
    }
    ocupado = bC.disabled = false;
    if (!vivo || !P.length) return;
    aviso.textContent = '';
    poe(P.map(p => [p.nome, !!p.versao, p.versao || 'Não encontrado.']));
    if (P.every(p => p.versao)) {
      if (!D.prog[n]) toca('fim');
      conclui(n, 100);
      troca(res, h('p', {}, `Tudo certo: o ${I.nome} está pronto para usar.`), pronto(l));
    } else if (!quieto) {
      toca('erro');
      troca(res, h('p', {}, 'Ainda não encontrei. Se você acabou de instalar, feche o Programaqui e abra de novo: só assim ele enxerga a novidade. Se não resolver, reinicie o computador.'));
    }
    res.scrollIntoView({ block: 'nearest' });
  }
  const tela = h(
    'div.pag.instala',
    {},
    h('div.inst-t', {}, ling(l.j, 52), h('div', {}, h('h1', {}, l.t), h('p.sub', {}, `Você vai instalar: ${I.pacote}. É gratuito. Tamanho: ${I.tam}.`))),
    h('div.linha', {}, seg, bt('Abrir a página oficial', () => api('site', { ling: k }).catch(e => (aviso.textContent = e.message)), '', 'seta'), h('span.fraco', {}, I.site)),
    passos,
    manual,
    h('section.inst-c', {}, h('h2.rot', {}, 'Conferência'), itens, h('div.linha', {}, bC, bt('Rever a aula', () => abreAula()), l.prox && bt('Seguir sem instalar', () => abreLicao(l.prox.n))), aviso, res),
    h('p.fraco', {}, 'O programa só mostra o caminho: ele não baixa nem instala nada por conta própria. Sem a instalação, você ainda pode ver as aulas e ler a documentação.')
  );
  const au = aula(l.voz || n, l.aula, () => abre(), 'Ver os passos');
  const abreAula = () => (troca(col, h('div.licao', {}, au.el)), au.abre(0));
  const abre = () => {
    au.para();
    troca(col, tela);
    confere(true);
  };
  return {
    el: moldura({ caminho: [[CAMINHOS[l.j].nome, () => vai('Trilha', { j: l.j })], [`${l.i}. ${l.t}`]], acoes: [btTema(), l.doc && bt('Documentação', () => vai('Documentacao', { p: l.doc, volta: ['Instala', { n, direto: true }, l.t] }), '', 'doc')], area: 'Trilha', rodape: [h('span', {}, `Lição ${l.i} de ${CAMINHOS[l.j].L.length}`), h('span', {}, l.o)], corpo: col }),
    titulo: l.t,
    doc: l.doc,
    pronta: () => (direto ? abre() : abreAula()),
    sai: () => ((vivo = false), au.para()),
    tecla: e => e.key === 'Enter' && document.activeElement === document.body && au.el.isConnected && (au.prox(), true)
  };
}
