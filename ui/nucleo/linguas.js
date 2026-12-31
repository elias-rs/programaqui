// As linguagens que rodam com o que está instalado no computador
import { api } from './ponte.js';
import { LINGUAS } from '../dados/instala.js';
const sei = {};
// Só o que deu certo fica guardado: quem acabou de instalar pode conferir de novo
export async function instalada(l, denovo) {
  if (sei[l] && !denovo) return sei[l];
  const P = await api('confere', { ling: l });
  if (P.every(p => p.versao)) sei[l] = P;
  else delete sei[l];
  return P;
}
export const falta = e => /^falta:/.test(e.message);
export const nomeL = l => (LINGUAS[l] || { nome: 'JavaScript' }).nome;
const R = {
  java: [
    [/';' expected/, 'falta ponto e vírgula no fim desta linha.'],
    [/'\)' or ',' expected|'\)' expected/, 'falta fechar um parêntese, ou uma vírgula entre os valores.'],
    [/cannot find symbol/, (m, t) => `o nome ${(/symbol:\s+\w+ (\S+)/.exec(t) || [])[1] || ''} não existe. Confira a escrita, as maiúsculas e se ele foi criado antes.`],
    [/incompatible types: possible lossy/, 'o valor é maior do que cabe nesse tipo. Um double não entra em um int sem converter.'],
    [/incompatible types: String cannot be converted/, 'um texto está no lugar de um número. Tire as aspas ou use Integer.parseInt.'],
    [/incompatible types/, 'o tipo do valor não combina com o que a linha espera.'],
    [/reached end of file/, 'falta fechar uma chave. Cada { precisa de um }.'],
    [/unclosed string/, 'falta fechar as aspas.'],
    [/missing return statement/, 'a função promete devolver um valor, e em algum caminho não devolve.'],
    [/might not have been initialized/, 'a variável foi usada antes de receber um valor.'],
    [/cannot assign a value to final/, 'esta variável é final, e não pode mudar.'],
    [/is already defined/, 'já existe uma variável com esse nome.'],
    [/class, interface, enum, or record expected/, 'sobrou ou falta uma chave antes desta linha.']
  ],
  kt: [
    [/[Uu]nresolved reference:? ?'?([\w.]*)/, m => `o nome ${m[1]} não existe. Confira a escrita e se ele foi criado antes.`],
    [/'?val'? cannot be reassigned/i, 'este valor é fixo. Para mudar depois, crie com var.'],
    [/[Tt]ype mismatch|actual type is|but .* was expected/, 'o tipo do valor não combina com o que a linha espera.'],
    [/[Ee]xpecting '?"/, 'falta fechar as aspas.'],
    [/[Ee]xpecting '?([)}\]])/, m => `falta fechar com ${m[1]}.`],
    [/Only safe .* or non-null/, 'este valor pode ser nulo. Use ?. ou ?: para cuidar da ausência.'],
    [/'?when'? expression must be exhaustive/, 'faltou tratar algum caso no when. Acrescente o else.']
  ],
  cs: [
    [/CS1003/, 'falta um sinal nesta linha ou no fim dela, como ponto e vírgula ou vírgula.'],
    [/CS1002/, 'falta ponto e vírgula no fim da linha.'],
    [/CS1026/, 'falta fechar um parêntese.'],
    [/CS1513/, 'falta fechar uma chave.'],
    [/CS1010|CS1039/, 'falta fechar as aspas.'],
    [/CS0103/, m => 'este nome não existe. Confira a escrita, as maiúsculas e se ele foi criado antes.'],
    [/CS0029|CS0266/, 'o tipo do valor não combina com o que a linha espera.'],
    [/CS0131/, 'este valor é fixo e não pode mudar.'],
    [/CS0165/, 'a variável foi usada antes de receber um valor.'],
    [/CS0161/, 'a função promete devolver um valor, e em algum caminho não devolve.'],
    [/CS1061|CS0117/, 'esse valor não tem essa ação. Confira o nome depois do ponto.'],
    [/CS0128/, 'já existe uma variável com esse nome.'],
    [/CS8803/, 'as classes e os records ficam no fim do arquivo, depois das outras linhas.']
  ],
  swift: [
    [/cannot find '([^']+)'/, m => `o nome ${m[1]} não existe. Confira a escrita e se ele foi criado antes.`],
    [/cannot assign to value: '([^']+)' is a 'let'/, m => `${m[1]} é fixo. Para mudar depois, crie com var.`],
    [/'let' constant/, 'este valor é fixo. Para mudar depois, crie com var.'],
    [/must be unwrapped/, 'este valor pode estar ausente. Use if let ou ?? para abrir com cuidado.'],
    [/unterminated string/, 'falta fechar as aspas.'],
    [/expected '([)}\]])'/, m => `falta fechar com ${m[1]}.`],
    [/cannot convert value/, 'o tipo do valor não combina com o que a linha espera.'],
    [/missing argument label '?([^']*)/, m => `falta o nome do valor na chamada: ${m[1]}`],
    [/missing return/, 'a função promete devolver um valor, e em algum caminho não devolve.'],
    [/switch must be exhaustive/, 'faltou tratar algum caso no switch.']
  ],
  rs: [
    [/cannot assign twice to immutable variable|cannot borrow `.*` as mutable, as it is not declared/, 'este valor é fixo. Para mudar depois, crie com let mut.'],
    [/cannot find value `([^`]+)`/, m => `o nome ${m[1]} não existe. Confira a escrita e se ele foi criado antes.`],
    [/cannot find (?:function|macro|type|struct)[^`]*`([^`]+)`/, m => `${m[1]} não existe. Confira a escrita.`],
    [/borrow of moved value|use of moved value/, 'este valor já mudou de dono. Empreste com & ou faça uma cópia com clone.'],
    [/mismatched types/, 'o tipo do valor não combina com o que a linha espera.'],
    [/expected `;`|expected one of .*`;`/, 'falta ponto e vírgula.'],
    [/unclosed delimiter/, 'falta fechar uma chave ou um parêntese.'],
    [/unterminated double quote/, 'falta fechar as aspas.'],
    [/non-exhaustive patterns/, 'faltou tratar algum caso no match.'],
    [/linker `[^`]+` not found|linking with/, 'o Rust está instalado, mas falta o ligador, a peça que monta o programa. Veja os passos da lição Instalar o Rust.']
  ],
  js: [
    [/(\S+) is not defined/, m => `o nome ${m[1]} não existe. Confira a escrita e se ele foi criado antes.`],
    [/Can't find variable: (\S+)/, m => `o nome ${m[1]} não existe. Confira a escrita e se ele foi criado antes.`],
    [/Assignment to constant|assign to readonly/, 'este valor é const, e não pode mudar. Use let.'],
    [/(\S+) is not a function/, m => `${m[1]} não é uma função. Confira o nome.`],
    [/null|undefined/, 'este valor não existe. Se veio de querySelector, confira o seletor e se o elemento está na página.'],
    [/Invalid or unexpected token|Unterminated|Unexpected EOF|end of (input|script)|missing \)/, 'falta fechar aspas, parêntese ou chave.'],
    [/Unexpected token|Unexpected identifier|SyntaxError/, 'o JavaScript não entendeu esta parte. Confira vírgulas, aspas e parênteses.'],
    [/already been declared|duplicate/, 'já existe uma variável com esse nome.'],
    [/^(Error: )?(A repetição|O programa)/, m => m.input.replace('Error: ', '').replace(/^./, x => x.toLowerCase())],
    [/querySelector.*not a valid selector|SyntaxError.*selector/, 'o seletor está escrito errado.']
  ]
};
const LINHA = { java: /Main\.java:(\d+): error: (.*)/, kt: /Main\.kt:(\d+):\d+:? error: (.*)/, cs: /Programa\.cs\((\d+),\d+\): (?:error|erro) (.*?)(?: \[|$)/, swift: /main\.swift:(\d+):\d+: error: (.*)/, node: /programa\.mjs:(\d+)/ };
// Só o que interessa da resposta do compilador: sem repetições e sem os caminhos do computador
export function enxuga(l, t) {
  if (l === 'cs' && /error CS|erro CS/.test(t)) return [...new Set(t.split('\n').filter(x => /(error|erro) CS/.test(x)).map(x => x.replace(/^.*[\\/](?=Programa\.cs)/, '').replace(/ \[[^\]]*\]\s*$/, '')))].join('\n');
  if (l === 'swift' && /main\.swift:\d+:\d+: error/.test(t)) return t.split('\n').filter(x => /^main\.swift:\d+:\d+: error/.test(x)).join('\n');
  return t;
}
// O primeiro erro do compilador, em português: { linha, t }
export function explica(l, txt) {
  let linha = 0,
    m = null;
  if (l === 'rs') {
    m = /^error(?:\[\w+\])?: (.*)/m.exec(txt);
    linha = m ? +(/--> main\.rs:(\d+)/.exec(txt.slice(m.index)) || [])[1] || 0 : +(/panicked at main\.rs:(\d+)/.exec(txt) || [])[1] || 0;
  } else if (LINHA[l]) {
    m = LINHA[l].exec(txt);
    linha = m ? +m[1] : 0;
  }
  const msg = (m && m[2 - (l === 'rs')]) || txt,
    q = R[l === 'node' ? 'js' : l].map(([e, t]) => [e.exec(msg), t]).find(x => x[0]);
  const t = q ? (typeof q[1] === 'string' ? q[1] : q[1](q[0], txt)) : null;
  return { linha, t };
}
// Erros durante a execução, comuns a várias linguagens
export function quebrou(l, txt) {
  const t = /ArithmeticException|DivideByZero|divide by zero|Division by zero/.test(txt) ? 'não existe divisão por zero.' : /OutOfBounds|out of range|IndexOutOf|ArgumentOutOfRange|index out of bounds/i.test(txt) ? 'essa posição não existe. Lembre que a contagem começa no zero.' : /NumberFormatException|FormatException|InputMismatch|ParseIntError|invalid digit/.test(txt) ? 'este texto não pode virar número.' : /NullPointerException|NullReference|unexpectedly found nil/.test(txt) ? 'um valor ausente foi usado como se existisse.' : /StackOverflow|stack overflow/i.test(txt) ? 'a função chamou a si mesma vezes demais.' : null;
  const n = /Main\.java:(\d+)|Main\.kt:(\d+)|Programa\.cs:line (\d+)|Programa\.cs:linha (\d+)|main\.rs:(\d+)|main\.swift:(\d+)|programa\.mjs:(\d+)/.exec(txt);
  return { linha: n ? +n.slice(1).find(Boolean) : 0, t };
}
