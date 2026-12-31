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
// faz: 'roda', 'janela', 'responde' ou 'confere'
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
  const fora = e.arq && e.arq !== 'programa.py' ? `Arquivo ${e.arq}, ` : '';
  const on = fora + (e.linha ? `${fora ? 'linha' : 'Linha'} ${e.linha}: ` : '');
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
  else if (e.tipo === 'FileNotFoundError') t = `o arquivo ${q && !/directory/.test(q) ? '“' + q + '”' : ''} não foi encontrado. Confira o nome e se ele já existe.`;
  else if (e.tipo === 'AssertionError') t = 'a conferência do assert falhou: o resultado não é o esperado.';
  else if (e.tipo === 'UnboundLocalError') t = 'a variável foi usada antes de ter valor dentro da função. Se ela é de fora, use global.';
  else if (e.tipo === 'TypeError' && /positional argument|takes|required/.test(m)) t = 'a quantidade de valores não combina com a função. Confira o que ela recebe, e se faltou o self.';
  else if (e.tipo === 'TypeError' && /not callable/.test(m)) t = 'isto não é uma função. Confira se sobrou um parêntese ou se o nome foi trocado.';
  else if (e.tipo === 'TypeError' && /abstract/.test(m)) t = 'esta classe é abstrata: crie um objeto de uma classe filha que tenha todos os métodos.';
  else if (e.tipo === 'TclError') t = m + '.';
  else if (e.tipo === 'ImportError') t = `o nome ${q ? '“' + q + '”' : ''} não existe nesse módulo.`;
  else if (e.tipo === 'RecursionError') t = 'a função chamou a si mesma vezes demais.';
  else if (e.tipo === 'MemoryError') t = 'o programa mostrou texto demais e foi interrompido. Confira se a repetição termina.';
  else if (e.tipo[0] === e.tipo[0].toUpperCase() && m && !/Error$/.test(e.tipo)) t = 'este erro foi levantado no seu código e ninguém tratou. Use try e except.';
  else t = 'algo deu errado aqui.';
  return { t: on + t, orig: `${e.tipo}: ${m}`, codigo: L };
}
