// A prática nas outras linguagens: Java, Kotlin, C#, Swift, Rust, JavaScript e páginas da Web
import { h, bt, troca } from '../nucleo/h.js';
import { D, grava, conclui, ap, muda } from '../nucleo/loja.js';
import { vai, moldura, btTema } from '../nucleo/app.js';
import { licao, CAMINHOS } from '../dados/trilha.js';
import { editor } from '../nucleo/editor.js';
import { nativo } from '../nucleo/nativo.js';
import { instalada, falta, nomeL } from '../nucleo/linguas.js';
import { caixa, umaVez, compara } from '../nucleo/caixa.js';
import { explica } from '../nucleo/linguas.js';
import { api } from '../nucleo/ponte.js';
import { pinta } from '../nucleo/cores.js';
import { toca } from '../nucleo/som.js';
import { celular, separa, comparaTelas } from '../nucleo/tela.js';
import { aula } from './aula.js';
import { abreLicao } from './Inicio.js';
import { btRoda, aba, pronto } from './Codigo.js';
const limpo = t => t.replace(/[ \t]+$/gm, '').trimEnd(),
  NOMES = { html: 'index.html', css: 'estilo.css', js: 'programa.js' };
// Diz onde o texto mostrado se separa do esperado
function diferenca(meu, certo) {
  const A = limpo(meu).split('\n'),
    B = limpo(certo).split('\n');
  if (A.join('\n') === B.join('\n')) return '';
  if (!limpo(meu)) return 'O programa não mostrou nada.';
  const i = B.findIndex((x, k) => x !== A[k]);
  if (i < 0) return `Sobrou uma linha: “${A[B.length]}”.`;
  return A[i] === undefined ? `Falta a linha ${i + 1}: “${B[i]}”.` : `Linha ${i + 1}: o esperado é “${B[i]}”. Veio “${A[i]}”.`;
}
function pedacos(s, P) {
  let i = 0;
  for (const p of P) {
    const j = s.indexOf(p, i);
    if (j < 0) return p;
    i = j + p.length;
  }
  return null;
}
const semComentario = (c, l) => (l === 'html' ? c.replace(/<!--[^]*?-->/g, '') : c.replace(/\/\*[^]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1'));
export default function Programa({ n, direto }) {
  const l = licao(n),
    pag = l.tipo === 'pagina',
    j = l.j,
    motor = l.node ? 'node' : j === 'web' ? 'js' : j,
    cor = l.node || j === 'web' ? 'js' : j,
    passo = j === 'web' ? 2 : 4,
    col = h('div.col');
  let tent = 0,
    vivo = true,
    passou = false,
    parou = false,
    naTela = false;
  // Uma página tem até três arquivos. Um programa tem um
  const partes = pag ? Object.keys(l.m) : ['cod'],
    ini = k => (pag ? l.ini[k] || '' : l.ini),
    nome = k => (pag ? NOMES[k] : l.arq),
    guardado = k => {
      const d = D.cod[n];
      return pag ? (d && typeof d === 'object' ? d[k] : undefined) : typeof d === 'string' ? d : undefined;
    };
  const situ = h('span', {}, 'Linha 1, coluna 1'),
    vs = h('span', {}, pag ? 'HTML, CSS e JavaScript' : motor === 'js' ? 'JavaScript' : nomeL(motor)),
    lista = h('ul.testes'),
    res = h('div.resultado', { role: 'status' });
  const poeTestes = T => troca(lista, T.map(([t, ok, det]) => h('li', { cls: ok === null ? '' : ok ? 'certo' : 'falta' }, h('span.bola'), h('span', {}, t, det && !ok && h('small', {}, det)))));
  poeTestes([...(pag ? [[l.acoes ? 'A página faz o que foi pedido' : 'O conteúdo é o pedido', null], ...(l.ver ? [['A aparência é a pedida', null]] : [])] : l.telas ? [[l.telas.length > 1 ? 'A tela faz o que foi pedido' : 'A tela tem as peças pedidas', null], ...(l.ver ? [['A aparência é a pedida', null]] : [])] : l.ex ? l.ex.map(e => [e[0].join('') ? `Com ${e[0].slice(0, 4).join(', ')}${e[0].length > 4 ? '…' : ''}` : 'O resultado é o pedido', null]) : [['O resultado é o pedido', null]]), ...(l.usa || []).map(u => ['Usa ' + u, null])]);
  const E = {};
  let previa = 0;
  for (const k of partes) {
    E[k] = editor({
      valor: guardado(k) ?? ini(k),
      modelo: l.livre ? '' : pag ? l.m[k] : l.m,
      ling: pag ? k : cor,
      passo,
      muda: v => {
        if (pag) (D.cod[n] = { ...(typeof D.cod[n] === 'object' ? D.cod[n] : {}), [k]: v });
        else D.cod[n] = v;
        grava();
        if (pag && k !== 'js') (clearTimeout(previa), (previa = setTimeout(mostraPagina, 500)));
      },
      move: p => (situ.textContent = `Linha ${p.l}, coluna ${p.c}`)
    });
  }
  const cods = () => Object.fromEntries(partes.map(k => [k, E[k].valor()]));
  const R = btRoda(() => executa()),
    janela = h('div.pagina-v'),
    consola = h('div.terminal.baixo', { role: 'log', 'aria-label': 'Console' }),
    fone = l.telas && celular(j === 'swift' ? 'ios' : 'android', x => api('responde', { texto: x }).catch(() => {})),
    alvo = l.telas && celular(j === 'swift' ? 'ios' : 'android'),
    vista = l.telas ? painel() : pag && h('section.vista.larga', { 'aria-label': 'Página' }, h('div.term-t', {}, 'Página'), janela, h('div.term-t', {}, 'Console'), consola);
  let cx = null;
  // O celular da pessoa e, na outra aba, a tela que a lição pede
  function painel() {
    const abaF = (t, q) => h('button', { 'aria-pressed': String(!q), onclick: e => (e.currentTarget.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))), (fone.el.hidden = q), (alvo.el.hidden = !q)) }, t),
      tab = h('button.chave', { role: 'switch', 'aria-checked': 'false', onclick: () => [fone, alvo].forEach(f => f.forma(tab.getAttribute('aria-checked') === 'false')) || tab.setAttribute('aria-checked', String(tab.getAttribute('aria-checked') === 'false')) }, h('i'), 'Tablet');
    alvo.mostra(l.telas[0]);
    alvo.el.inert = true;
    alvo.el.hidden = true;
    espera_();
    return h('section.vista.fone', { 'aria-label': 'Celular simulado' }, h('div.term-t', {}, h('span.segm', { role: 'group', 'aria-label': 'O que mostrar' }, abaF('Seu app', false), abaF('Como deve ficar', true)), h('span.vao'), tab), h('div.fone-l', {}, fone.el, alvo.el));
  }
  function espera_() {
    fone.limpa(h('p.s-vazio', {}, 'Aperte Executar para ver a sua tela aqui.'));
  }
  // A página de verdade, para a pessoa usar
  function mostraPagina() {
    if (!pag || !vivo) return;
    if (cx) cx.fecha();
    troca(consola, h('span.fraco', {}, 'O que o console.log mostrar aparece aqui.'));
    let nada = true;
    const poe = (...x) => (nada && troca(consola), (nada = false), consola.append(...x), (consola.scrollTop = consola.scrollHeight));
    cx = caixa(
      { ...cods(), vivo: true },
      {
        em: janela,
        aoDizer: d => {
          if (d.log) poe(d.log);
          if (d.erro) {
            const x = explica('js', d.erro.msg);
            poe(h('div.k-erro', {}, (d.erro.linha ? `Linha ${d.erro.linha}: ` : '') + (x.t || d.erro.msg)), h('div.fraco', {}, d.erro.msg));
            if (E.js && d.erro.linha) E.js.marca(d.erro.linha);
          }
        }
      }
    );
    cx.resposta.catch(() => {});
  }
  const usos = () => {
    const c = cods(),
      t = partes.map(k => semComentario(c[k], pag ? k : cor)).join('\n') + (l.usa && l.usa.includes('//') ? c.cod : '');
    return (l.usa || []).map(u => ['Usa ' + u, t.replace(/\s+/g, ' ').includes(u), 'A lição pede para usar isso no código.']);
  };
  function resultado(T) {
    if (!vivo) return;
    poeTestes(T);
    if (T.every(t => t[1])) {
      if (!passou) toca('fim');
      passou = true;
      conclui(n, Math.max(60, 100 - tent * 10));
      troca(res, pronto(l));
      res.scrollIntoView({ block: 'nearest' });
    } else {
      tent += 1;
      toca('erro');
      ajuda(pag ? 'A página abriu, mas ainda falta algo. Veja a lista acima.' : 'O programa rodou, mas ainda falta algo. Veja a lista acima.');
    }
  }
  const ajuda = t => (troca(res, h('p', {}, t), tent > 1 && h('p.dica-c', {}, h('b', {}, 'Dica: '), l.d), tent > 2 && h('button.elo', { onclick: () => mostra('solução') }, 'Ver uma solução')), res.scrollIntoView({ block: 'nearest' }));
  async function confere() {
    const T = [];
    if (l.telas) {
      // O programa da pessoa continua aberto no celular. A conferência usa outra cópia dele
      const r = await api('executa', { ling: motor, entradas: l.acoes || [] });
      if (!vivo) return;
      const meu = separa(r.saida).telas;
      return resultado([...comparaTelas(meu, l.telas, l.acoes, l.ver), ...usos()]);
    }
    for (const [e, P] of l.ex || [[[], null]]) {
      let r;
      if (motor === 'js') {
        const q = await umaVez({ js: E.cod.valor(), entradas: e });
        r = { saida: q.saida, ok: !q.erro && q.falta === undefined, erro: q.falta !== undefined ? 'O programa pediu mais respostas do que o combinado.' : q.erro && q.erro.msg };
      } else r = await api('executa', { ling: motor, entradas: e });
      if (!vivo) return;
      if (l.ex) {
        const f = pedacos(r.saida, P);
        T.push([e.join('') ? `Com ${e.slice(0, 4).join(', ')}${e.length > 4 ? '…' : ''}` : 'O resultado é o pedido', f === null && r.ok, r.tempo ? 'O programa não terminou.' : f !== null ? `Faltou mostrar: ${f}` : 'O programa parou com um erro.']);
      } else {
        const d = diferenca(r.saida, l.sai);
        T.push(['O resultado é o pedido', !d && r.ok, d || 'O programa parou com um erro.']);
      }
    }
    resultado([...T, ...usos()]);
  }
  const term =
    !pag &&
    nativo({
      l: motor,
      aoTela: l.telas && (t => fone.mostra(t)),
      arquivos: () => l.arquivos || {},
      aoFaltar: () => instala(),
      async aoFim({ r, linha, parou: p, espera, falta: f, tela }) {
        naTela = !!tela;
        R.poe(!!espera && !tela);
        if (l.telas && (p || f)) espera_();
        if (p || f) return (parou = true);
        if (linha) E.cod.marca(linha);
        if (espera && !tela) return;
        if (r && r.erro) return (tent += 1), toca('erro'), tent > 2 && ajuda('Leia a mensagem no terminal: ela diz a linha e o motivo.');
        try {
          await confere();
        } catch (e) {
          if (vivo && e.message !== 'parado') ajuda('A conferência não funcionou: ' + e.message);
        }
      }
    });
  const instala = () => {
    const L = CAMINHOS[j].L,
      x = L.find(y => y.tipo === 'instala');
    abreLicao(x.n);
  };
  async function executa() {
    if (pag) {
      mostraPagina();
      try {
        const k = { fotos: true, acoes: l.acoes || [], ver: l.ver || [] },
          [meu, certo] = await Promise.all([umaVez({ ...cods(), ...k }), umaVez({ ...l.m, ...k })]);
        if (!vivo) return;
        if (meu.erro) return (tent += 1), toca('erro'), ajuda('O JavaScript parou com um erro. Veja o Console, embaixo da página.');
        if (meu.falta !== undefined) return ajuda('Nesta lição, a página não precisa perguntar nada com prompt.');
        resultado([...compara(meu, certo, l.acoes), ...usos()]);
      } catch (e) {
        if (vivo) ajuda('A página não respondeu. Confira se alguma repetição não termina.');
      }
      return;
    }
    if (term.ocupado()) {
      // Com a tela aberta, o botão recomeça com o código novo
      if (!naTela) return term.para();
      term.fecha();
    }
    naTela = false;
    const cod = E.cod.valor();
    if (!cod.trim()) return term.diz(h('span.fraco', {}, 'Escreva o código antes de executar.'));
    mostra('cod');
    parou = false;
    R.poe(true);
    term.roda(cod, l.arq);
  }
  const abas = h('div.abas'),
    folha = h('div.so-ler', { hidden: true, tabindex: 0 }),
    mesaEd = h('div.eds', {}, partes.map(k => E[k].el), folha),
    F = l.arquivos || {};
  let aberta = partes[0];
  function mostra(q) {
    aberta = q;
    const N = [...partes.map(k => [k, nome(k)]), ...Object.keys(F).map(f => [f, f]), ...(tent > 2 || q === 'solução' ? [['solução', 'solução']] : [])];
    troca(abas, N.map(([k, t]) => aba(t, partes.includes(k) || k === 'solução' ? j : null, N.length > 1 ? { 'aria-pressed': String(k === q), onclick: () => mostra(k) } : null)), h('span.vao'), partes.includes(q) && !l.livre && aj);
    for (const k of partes) E[k].el.hidden = k !== q;
    folha.hidden = partes.includes(q);
    if (q === 'solução') troca(folha, pag ? partes.filter(k => (l.m[k] || '') !== ini(k)).map(k => [h('h2.rot', {}, NOMES[k]), h('pre', {}, pinta(l.m[k], k))]) : h('pre', {}, pinta(l.m, cor)));
    else if (!partes.includes(q)) troca(folha, h('pre', {}, F[q]));
    else E[q].refaz();
  }
  const aj = h('button.chave', { role: 'switch', 'aria-checked': ap().ajuda, onclick: () => (muda({ ajuda: !ap().ajuda }), aj.setAttribute('aria-checked', ap().ajuda), partes.forEach(k => E[k].refaz()), E[aberta] && E[aberta].foco()) }, h('i'), 'Digitar junto');
  // Em uma página, começa pelo arquivo em que há algo a fazer
  const primeira = partes.find(k => pag && l.m[k] !== ini(k)) || partes[0];
  mostra(primeira);
  const oficina = h(
    'div.oficina',
    { cls: pag ? 'com-pagina' : l.telas ? 'com-fone' : '' },
    h(
      'section.tarefa',
      { 'aria-label': 'Tarefa' },
      h('h1', {}, l.t),
      h('ol.passos-t', {}, l.p.map(x => h('li', {}, h('span', {}, x)))),
      h('p.dica-c', {}, h('b', {}, 'Lembrete: '), l.d),
      h('h2.rot', {}, 'Conferência'),
      lista,
      res,
      l.doc && h('button.elo', { onclick: () => vai('Documentacao', { p: l.doc, volta: ['Programa', { n, direto: true }, l.t] }) }, 'Ler na documentação'),
      h('div.linha', {}, bt('Rever a aula', () => abreAula()), bt('Recomeçar', () => (partes.forEach(k => E[k].poe(ini(k))), mostra(primeira), E[primeira].foco(), pag && mostraPagina())))
    ),
    h('section.mesa-c', {}, abas, mesaEd, term && [h('div.term-t', {}, 'Terminal'), term.el]),
    vista
  );
  const au = aula(l.voz || n, l.aula, () => abreEditor(), 'Ir para o editor');
  const abreAula = () => {
    if (term && term.ocupado()) term.para();
    if (cx) cx.fecha();
    troca(col, h('div.licao', {}, au.el));
    R.b.hidden = true;
    au.abre(0);
  };
  const abreEditor = () => {
    au.para();
    R.b.hidden = false;
    troca(col, oficina);
    E[primeira].refaz();
    E[primeira].foco();
    mostraPagina();
    if (term && motor !== 'js')
      instalada(motor).then(
        P => {
          if (!vivo) return;
          const f = P.find(p => !p.versao);
          vs.textContent = f ? `${nomeL(motor)} não instalado` : P[P.length - 1].versao.replace(/\s*[({].*/, '').slice(0, 48);
          if (f && !term.ocupado()) term.diz(h('div.k-erro', {}, `${f.nome} ainda não está instalado, ou não foi encontrado.`), h('div.fraco', {}, 'Você pode ler a aula e escrever o código. Para executar, instale primeiro.'), h('button.bt.forte', { onclick: instala }, 'Ver como instalar'));
        },
        () => {}
      );
  };
  return {
    el: moldura({ caminho: [[CAMINHOS[j].nome, () => vai('Trilha', { j })], [`${l.i}. ${l.t}`]], acoes: [btTema(), R.b], area: 'Trilha', rodape: [vs, situ, h('span', {}, `Espaços: ${passo}`), h('span', {}, `Lição ${l.i} de ${CAMINHOS[j].L.length}`)], corpo: col }),
    titulo: l.t,
    doc: l.doc,
    pronta: () => (direto ? abreEditor() : abreAula()),
    sai: () => ((vivo = false), clearTimeout(previa), au.para(), term && term.fecha(), cx && cx.fecha()),
    tecla(e, c) {
      if (R.b.hidden) return e.key === 'Enter' && document.activeElement === document.body && (au.prox(), true);
      if (e.key === 'F5' || (c && e.key === 'Enter')) return executa(), true;
    }
  };
}
