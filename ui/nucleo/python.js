// Conversa com o Python, que roda em um trabalhador à parte (py/trabalho.js)
let w = null,
  n = 0,
  pronto = null;
export let versao = '';
const abertos = new Map();
export function liga() {
  if (w) return pronto;
  w = new Worker(new URL('../py/trabalho.js', import.meta.url), { type: 'module' });
  pronto = new Promise((s, f) => {
    w.onmessage = e => {
      const d = e.data;
      if (d.pronto) return s((versao = d.pronto));
      if (d.id === undefined) return f(new Error(d.falhou));
      const p = abertos.get(d.id);
      abertos.delete(d.id);
      if (p) d.r ? p[0](d.r) : p[1](new Error(d.falhou));
    };
    w.onerror = e => f(new Error(e.message || 'O Python não abriu.'));
  });
  pronto.catch(() => {});
  return pronto;
}
export function para() {
  if (w) w.terminate();
  w = null;
  abertos.forEach(p => p[1](new Error('parado')));
  abertos.clear();
  liga();
}
export async function roda(dados) {
  await liga();
  return new Promise((s, f) => {
    abertos.set(++n, [s, f]);
    w.postMessage({ id: n, ...dados });
  });
}
// A mensagem do Python em português, com o que fazer
export function explica(e, cod) {
  const m = e.msg,
    q = (m.match(/'([^']*)'/) || [])[1],
    L = ((cod.split('\n')[(e.linha || 1) - 1] || '') + '').trim();
  const on = e.linha ? `Linha ${e.linha}: ` : '';
  let t;
  if (e.tipo === 'IndentationError' || e.tipo === 'TabError')
    t = /expected an indented/.test(m) ? 'falta o recuo. Depois de dois pontos, a linha de baixo começa com quatro espaços.' : 'o recuo não combina com as linhas de cima. Confira os espaços do começo.';
  else if (e.tipo === 'SyntaxError') {
    if (/unterminated .*string/.test(m)) t = 'falta fechar as aspas.';
    else if (/was never closed/.test(m)) t = `falta fechar ${q === '(' ? 'o parêntese' : q === '[' ? 'o colchete' : 'a chave'}.`;
    else if (/unmatched/.test(m)) t = `sobrou um ${q} sem par.`;
    else if (/expected ':'/.test(m)) t = 'faltam os dois pontos no fim.';
    else if (/Missing parentheses/.test(m)) t = 'o print precisa de parênteses: print("texto").';
    else if (/Perhaps you forgot a comma/.test(m)) t = 'parece que falta uma vírgula, um sinal ou aspas.';
    else if (/Maybe you meant '=='/.test(m)) t = 'para comparar, use dois sinais de igual: ==.';
    else t = 'o Python não entendeu esta linha. Compare com um exemplo que funciona.';
  } else if (e.tipo === 'NameError')
    t = q && ({ Print: 'print', PRINT: 'print', prnt: 'print', pint: 'print', imput: 'input', Input: 'input' }[q] ? `“${q}” não existe. Você quis dizer ${{ Print: 'print', PRINT: 'print', prnt: 'print', pint: 'print', imput: 'input', Input: 'input' }[q]}?` : `o nome “${q}” ainda não existe. Confira a escrita ou crie a variável antes. Se for um texto, use aspas.`);
  else if (e.tipo === 'ZeroDivisionError') t = 'não existe divisão por zero.';
  else if (e.tipo === 'ValueError' && /invalid literal|could not convert/.test(m)) t = 'este texto não pode virar número. Use só algarismos e ponto no lugar da vírgula.';
  else if (e.tipo === 'TypeError' && /can only concatenate|unsupported operand/.test(m)) t = 'você misturou texto com número. Transforme com int(), float() ou str().';
  else if (e.tipo === 'IndexError') t = 'essa posição não existe. Lembre que a contagem começa no zero.';
  else if (e.tipo === 'KeyError') t = `a chave ${q ? '“' + q + '”' : ''} não existe no dicionário.`;
  else if (e.tipo === 'AttributeError') t = 'esse valor não tem essa ação. Confira o nome depois do ponto.';
  else if (e.tipo === 'ModuleNotFoundError') t = `o módulo “${q}” não está disponível aqui.`;
  else if (e.tipo === 'RecursionError') t = 'a função chamou a si mesma vezes demais.';
  else if (e.tipo === 'MemoryError') t = 'o programa mostrou texto demais e foi interrompido. Confira se a repetição termina.';
  else t = 'algo deu errado aqui.';
  return { t: on + t, orig: `${e.tipo}: ${m}`, codigo: L };
}
