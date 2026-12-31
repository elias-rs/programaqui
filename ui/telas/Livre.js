import { h, ic, bt, troca, ling } from '../nucleo/h.js';
import { D, grava, perfil } from '../nucleo/loja.js';
import { vai, moldura, btTema } from '../nucleo/app.js';
import { editor } from '../nucleo/editor.js';
import { terminal } from '../nucleo/terminal.js';
import { liga } from '../nucleo/python.js';
import { btRoda, aba } from './Codigo.js';
const MODELO = '# Seu rascunho: escreva o que quiser e aperte F5\nnome = input("Seu nome? ")\nprint(f"Oi, {nome}!")\n';
export default function Livre({ abrir, codigo } = {}) {
  // Um exemplo da documentação vira um arquivo novo, sem apagar nada
  if (abrir) {
    let n = abrir + '.py';
    for (let i = 2; D.arq[n] !== undefined && D.arq[n] !== codigo; i++) n = `${abrir}_${i}.py`;
    D.arq[n] = codigo;
    D.arqA = n;
    grava();
  }
  if (!Object.keys(D.arq).length) D.arq['rascunho.py'] = MODELO;
  let at = D.arqA && D.arq[D.arqA] !== undefined ? D.arqA : Object.keys(D.arq)[0],
    ed = null;
  const lista = h('div.arqs'),
    meio = h('div.mesa-c'),
    aviso = h('p.erro-t', { role: 'alert' }),
    situ = h('span', {}, ''),
    vs = h('span', {}, 'Python');
  const vista = h('section.vista', { hidden: true, 'aria-label': 'Janela do programa' });
  const R = btRoda(() => executa()),
    term = terminal({
      vista,
      // Os outros arquivos ficam na mesma pasta: um pode importar ou ler o outro
      arquivos: () => Object.fromEntries(Object.entries(D.arq).filter(([n]) => n !== at)),
      aoCriar(N) {
        let mudou = false;
        for (const [n, t] of Object.entries(N))
          if (t !== D.arq[n] && n !== at && !t.startsWith('som:') && !/^\(\d+ bytes\)$/.test(t) && n !== '__proto__' && !n.includes('/')) (D.arq[n] = t), (mudou = true);
        if (mudou) grava(), des();
      },
      aoFim: ({ linha, espera, janela, fechou }) => (R.poe(!!espera || (!!janela && !fechou)), linha && ed.marca(linha))
    });
  const executa = () => {
    if (term.ocupado()) return term.para();
    if (!/\.py$/i.test(at)) return term.diz(h('span.fraco', {}, 'Este arquivo guarda dados. Abra um arquivo .py para executar.'));
    R.poe(true);
    term.roda(ed.valor(), at);
  };
  function abre(n) {
    if (term.ocupado()) term.para();
    at = D.arqA = n;
    ed = editor({ valor: D.arq[n], muda: v => ((D.arq[n] = v), grava()), move: p => (situ.textContent = `Linha ${p.l}, coluna ${p.c}`) });
    troca(meio, h('div.abas', {}, aba(n, /\.py$/i.test(n) ? 'py' : null)), ed.el, h('div.term-t', {}, 'Terminal'), term.el);
    des();
    ed.foco();
  }
  function novo() {
    aviso.textContent = '';
    const c = h('input', { 'aria-label': 'Nome do arquivo', maxlength: 40, placeholder: 'jogo.py', autocomplete: 'off' });
    const ok = () => {
      let n = c.value.trim().replace(/\s+/g, '_');
      if (!n) return des();
      if (!/\.(py|txt|csv|json|md)$/i.test(n)) n += '.py';
      if (!/^[\p{L}\p{N}_.-]+$/u.test(n) || n === '__proto__.py') return (aviso.textContent = 'Use letras, números e traço baixo no nome.');
      if (D.arq[n] !== undefined) return (aviso.textContent = 'Já existe um arquivo com esse nome.');
      D.arq[n] = '';
      grava();
      abre(n);
    };
    c.addEventListener('keydown', e => (e.key === 'Enter' ? ok() : e.key === 'Escape' && des()));
    lista.append(h('div.novo-a', {}, c, h('button.mini.larga', { onclick: ok }, 'Criar')));
    c.focus();
  }
  // Apagar pede dois cliques, para não perder um arquivo sem querer
  let vaiApagar = '';
  function des() {
    aviso.textContent = '';
    troca(
      lista,
      Object.keys(D.arq).sort().map(n =>
        h('div.arq', { cls: n === at ? 'agora' : '' }, h('button', { onclick: () => ((vaiApagar = ''), abre(n)) }, /\.py$/i.test(n) ? ling('py', 17) : ic('arq', 17), n), h('button.mini', { 'aria-label': vaiApagar === n ? 'Confirmar: apagar ' + n : 'Apagar ' + n, cls: vaiApagar === n ? 'larga perigo' : '', onclick: () => apaga(n) }, vaiApagar === n ? 'Apagar?' : ic('lixo', 16)))
      )
    );
  }
  function apaga(n) {
    if (vaiApagar !== n) return (vaiApagar = n), des();
    vaiApagar = '';
    delete D.arq[n];
    if (!Object.keys(D.arq).length) D.arq['rascunho.py'] = MODELO;
    grava();
    n === at ? abre(Object.keys(D.arq)[0]) : des();
  }
  liga().then(v => (vs.textContent = 'Python ' + v), () => (vs.textContent = 'Python não abriu'));
  return {
    el: moldura({ caminho: [['Início', () => vai('Inicio')], ['Editor livre']], acoes: [btTema(), R.b], area: 'Livre', rodape: [vs, situ, h('span', {}, perfil.id ? 'Salvo no seu perfil' : 'Visitante: nada fica gravado')], corpo: h('div.oficina', {}, h('section.tarefa.fina', { 'aria-label': 'Arquivos' }, h('h2.rot', {}, 'Arquivos'), lista, aviso, bt('Novo arquivo', novo, '', 'mais')), meio, vista) }),
    titulo: 'Editor livre',
    pronta: () => abre(at),
    sai: () => term.fecha(),
    tecla: (e, c) => (e.key === 'F5' || (c && e.key === 'Enter')) && (executa(), true)
  };
}
