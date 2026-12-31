// Junta as lições em duas jornadas e descreve o que ainda vem
import { LOGICA, UNIDADES_LOGICA } from './logica.js';
import { PYTHON, UNIDADES_PYTHON } from './python.js';
import imperativa from './imperativa.js';
import avancada from './avancada.js';
import objetos from './objetos.js';
import estruturas from './estruturas.js';
import janelas from './janelas.js';
import jogos from './jogos.js';
import git from './git.js';
import web from './web.js';
import java from './java.js';
import kt from './kt.js';
import cs from './cs.js';
import swift from './swift.js';
import rs from './rs.js';
const dez = (nomes, L) => nomes.map((nome, i) => ({ nome, L: L.slice(i * 10, i * 10 + 10) }));
const docLogica = i => 'guia/logica#' + (i < 10 ? 'passos' : i < 16 ? 'decidir' : i < 20 ? 'repetir' : i < 30 ? 'variaveis' : 'plano');
const jornada = (id, nome, ini, E) => {
  let n = ini;
  const etapas = E.map(([nome, desc, U]) => ({ nome, desc, un: U.map(u => ({ nome: u.nome, L: u.L.map(l => ({ ...l, n: n++, j: id })) })) })),
    L = etapas.flatMap(e => e.un.flatMap(u => u.L));
  L.forEach((l, i) => ((l.i = i + 1), (l.prox = L[i + 1])));
  return { id, nome, etapas, L };
};
const ETAPA = { 'Primeiros programas': ['Primeiros programas', 'Variáveis, contas, perguntas'], 'Decidir e repetir': ['Decidir e repetir', 'Condições e laços'], 'Funções e coleções': ['Funções e coleções', 'Dividir o trabalho e guardar muitos valores'], 'Objetos e erros': ['Objetos e erros', 'Tipos próprios, contratos e exceções'], 'Páginas com HTML': ['HTML', 'O que existe na página'], 'Aparência com CSS': ['CSS', 'Cores, tamanhos e posições'], 'Página viva': ['Página viva', 'JavaScript que muda a página'] };
// Nas linguagens novas, cada parte é uma etapa
const outra = (id, nome, ini, U) => jornada(id, nome, ini, U.map(u => [...(ETAPA[u.nome] || [u.nome, /^Prep/.test(u.nome) ? 'Conhecer, instalar e compilar' : /Node/.test(u.nome) ? 'Arquivos e ferramentas de terminal' : 'O que esta linguagem tem de especial']), u.L.length < 7 ? [{ nome: 'Lições', L: u.L }] : [{ nome: 'Primeira parte', L: u.L.slice(0, 5) }, { nome: 'Segunda parte', L: u.L.slice(5) }]]));
// O número da lição é também o nome do arquivo de voz. O Git começa no 401
export const CAMINHOS = {
  py: jornada('py', 'Python', 1, [
    ['Lógica', 'Pensar em passos, sem código', dez(UNIDADES_LOGICA, LOGICA.map(([t, o, aula, at], i) => ({ t, o, aula, at, tipo: 'logica', doc: docLogica(i) })))],
    ['Programação imperativa', 'Python de verdade no editor', [...dez(UNIDADES_PYTHON, PYTHON.map(l => ({ ...l, tipo: 'codigo' }))), ...imperativa]],
    ['Programação avançada', 'Arquivos, erros, módulos e testes', avancada],
    ['Orientação a objetos', 'Classes que trabalham juntas', objetos],
    ['Estrutura de dados', 'Guardar, procurar e ordenar', estruturas],
    ['Interface gráfica', 'Janelas, botões e o primeiro aplicativo', janelas],
    ['Jogos', 'Movimento, regras, sons e fases', jogos]
  ]),
  git: jornada('git', 'Git e GitHub', 401, [['Git e GitHub', 'Versões, ramos e publicação', git]]),
  web: outra('web', 'Web', 501, web),
  java: outra('java', 'Java', 601, java),
  kt: outra('kt', 'Kotlin', 701, kt),
  cs: outra('cs', 'C#', 801, cs),
  swift: outra('swift', 'Swift', 901, swift),
  rs: outra('rs', 'Rust', 1001, rs)
};
const TODAS = new Map(Object.values(CAMINHOS).flatMap(j => j.L.map(l => [l.n, l])));
export const licao = n => TODAS.get(n);
export const JORNADAS = [
  ['py', 'Python', 'Da lógica às janelas e aos jogos'],
  ['git', 'Git e GitHub', 'Versões e publicação do código'],
  ['web', 'Web', 'HTML, CSS, JavaScript e Node.js'],
  ['swift', 'Swift', 'A linguagem do iPhone, do iPad e do Mac'],
  ['kt', 'Kotlin', 'A linguagem dos aplicativos Android'],
  ['java', 'Java', 'Sistemas de empresa e Android'],
  ['cs', 'C#', 'Programas para Windows e jogos'],
  ['rs', 'Rust', 'Programas rápidos e seguros']
];
// Infantil: 15 fases do robô. mapa, blocos, libera repetição, solução conferida nos testes
export const FASES = [
  [['r.x'], 2, 0, 'dd'], [['r...x'], 4, 0, 'dddd'], [['r..', '..x'], 3, 0, 'ddb'], [['r..', '...', '..x'], 4, 0, 'ddbb'], [['r*.', '..x'], 3, 0, 'ddb'],
  [['r#x', '...'], 4, 0, 'bddc'], [['x..', '#..', 'r..'], 4, 0, 'dcce'], [['r.*', '##.', 'x..'], 6, 0, 'ddbbee'], [['r#.x', '.#.#', '....'], 8, 0, 'bbddccd'], [['*..x', '.##.', 'r..*'], 10, 0, 'ccbbdddcc'],
  [['r....x'], 2, 1, '5(d)'], [['r', '.', '.', '.', 'x'], 2, 1, '4(b)'], [['r..', '#..', '##x'], 3, 1, '2(db)'], [['r*.*.*x'], 2, 1, '6(d)'], [['r...', '##*.', '##*.', '##x.'], 4, 1, '2(d)3(b)']
];
