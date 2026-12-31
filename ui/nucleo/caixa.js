// Abre a caixa isolada (caixa.html) onde o HTML, o CSS e o JavaScript de quem estuda funcionam
let n = 0;
export function caixa(pedido, { em, aoDizer = () => {}, tempo = 12000 } = {}) {
  const f = document.createElement('iframe'),
    id = ++n;
  f.setAttribute('sandbox', 'allow-scripts allow-forms');
  f.title = 'Página da lição';
  f.src = new URL('../caixa.html', import.meta.url);
  let fora = false,
    t = 0,
    larga = null;
  const ouve = e => {
    const d = e.data;
    if (e.source !== f.contentWindow || !d || !d.caixa) return;
    if (d.pronta) return f.contentWindow.postMessage({ abre: { ...pedido, id } }, '*');
    if (d.id !== id) return;
    if (d.fim || d.falta !== undefined) (clearTimeout(t), larga[0](d));
    else aoDizer(d);
  };
  const fecha = () => {
    if (fora) return;
    fora = true;
    clearTimeout(t);
    removeEventListener('message', ouve);
    f.remove();
    larga[1](new Error('parado'));
  };
  const resposta = new Promise((s, r) => {
    larga = [s, r];
    t = setTimeout(() => r(new Error('A página não respondeu.')), tempo);
  });
  resposta.catch(() => {});
  addEventListener('message', ouve);
  if (em) em.replaceChildren(f);
  else {
    f.className = 'escondida';
    f.setAttribute('aria-hidden', 'true');
    f.tabIndex = -1;
    document.body.append(f);
  }
  return { resposta, fecha, el: f };
}
// Executa uma vez, sem mostrar, e devolve o resultado
export async function umaVez(pedido) {
  const c = caixa(pedido);
  try {
    return await c.resposta;
  } finally {
    c.fecha();
  }
}
const nomes = { h1: 'título h1', h2: 'título h2', h3: 'título h3', p: 'parágrafo', li: 'item de lista', a: 'link', img: 'imagem', button: 'botão', input: 'caixa de texto', label: 'label', td: 'dado da tabela', th: 'título da tabela' },
  ACAO = a => {
    const [, v, r] = /^(\w+) ?(.*)$/.exec(a);
    return v === 'clica' ? 'depois de clicar em ' + r : v === 'digita' ? 'depois de digitar ' + r.replace(/^\S+ /, '') : v === 'tecla' ? 'depois da tecla ' + r : 'depois de esperar';
  };
const descreve = ([cam, t, a]) => {
  const g = cam.split(' > ').pop();
  return `${nomes[g] || g || 'texto'}${t ? ` “${t}”` : ''}${a && a.valor ? ` com “${a.valor}”` : ''}`;
};
// Compara a página da pessoa com a da solução. Devolve [o que confere, certo, explicação]
export function compara(meu, certo, acoes = []) {
  const T = [];
  let det = '';
  const [M, C] = [meu.fotos, certo.fotos];
  for (let i = 0; i < C.length && !det; i++) {
    const A = M[i][0],
      B = C[i][0],
      quando = i ? ` (${ACAO(acoes[i - 1])})` : '';
    for (let k = 0; k < Math.max(A.length, B.length) && !det; k++) {
      if (JSON.stringify(A[k]) === JSON.stringify(B[k])) continue;
      if (!A[k]) det = `Falta: ${descreve(B[k])}${quando}.`;
      else if (!B[k]) det = `Sobrou: ${descreve(A[k])}${quando}.`;
      else if (A[k][0] !== B[k][0]) det = A[k][0].split(' > ').pop() === B[k][0].split(' > ').pop() ? `${descreve(A[k])} está no lugar errado. Deveria ficar em ${B[k][0].split(' > ').slice(0, -1).join(' > ') || 'nenhuma outra tag'}${quando}.` : `Esperado: ${descreve(B[k])}. Veio: ${descreve(A[k])}${quando}.`;
      else if (A[k][1] !== B[k][1]) det = `No ${nomes[B[k][0].split(' > ').pop()] || B[k][0] || 'texto'}, o esperado é “${B[k][1]}”. Veio “${A[k][1]}”${quando}.`;
      else {
        const x = Object.keys({ ...A[k][2], ...B[k][2] }).find(y => A[k][2][y] !== B[k][2][y]);
        det = x === 'valor' ? `A caixa deveria ter “${B[k][2].valor || ''}”${quando}.` : B[k][2][x] === undefined ? `Em ${descreve(B[k])}, o ${x} não era para estar aí.` : `Em ${descreve(B[k])}, o ${x} deveria ser “${B[k][2][x]}”.`;
      }
    }
  }
  T.push([acoes.length ? 'A página faz o que foi pedido' : 'O conteúdo é o pedido', !det, det]);
  if (C[0][1].length) {
    let e = '';
    for (let i = 0; i < C.length && !e; i++) for (const [k, v] of C[i][1]) if (!e && (M[i][1].find(x => x[0] === k) || [])[1] !== v) e = `Confira ${k.split(' ').pop().replace(/^(padding|margin)-top$/, '$1').replace(/^border-top-(left-)?(width|color|radius)$/, (_, l, q) => (q === 'radius' ? 'border-radius' : 'border')).replace('column-gap', 'gap').replace('background-color', 'background')} em ${k.replace(/ \S+$/, '')}${i ? `, ${ACAO(acoes[i - 1])}` : ''}.`;
    T.push(['A aparência é a pedida', !e, e]);
  }
  return T;
}
