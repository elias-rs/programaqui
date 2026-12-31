// Junta as lições prontas em uma trilha só e descreve o que ainda vem
import { LOGICA, UNIDADES_LOGICA } from './logica.js';
import { PYTHON, UNIDADES_PYTHON } from './python.js';
export const LICOES = [
  ...LOGICA.map(([t, o, aula, at]) => ({ t, o, aula, at, tipo: 'logica' })),
  ...PYTHON.map(l => ({ ...l, tipo: 'codigo' }))
].map((l, i) => ({ n: i + 1, ...l }));
export const TOTAL = LICOES.length;
const un = (U, ini) => U.map((nome, i) => ({ nome, L: LICOES.slice(ini + i * 10, ini + i * 10 + 10) }));
export const ETAPAS = [
  { nome: 'Lógica', desc: 'Pensar em passos, sem código', un: un(UNIDADES_LOGICA, 0) },
  { nome: 'Programação imperativa', desc: 'Python de verdade no editor', un: un(UNIDADES_PYTHON, 40), falta: 40 }
];
export const DEPOIS = [
  ['Programação avançada', 50], ['Orientação a objetos', 45], ['Estrutura de dados', 50], ['Interface gráfica', 40], ['Jogos', 35]
];
export const JORNADAS = [
  ['py', 'Python', 'Automação, dados e jogos simples', 1],
  ['web', 'Web', 'Páginas e aplicativos no navegador'],
  ['swift', 'Swift e SwiftUI', 'Aplicativos para iPhone, iPad e Mac'],
  ['kt', 'Kotlin e Jetpack Compose', 'Aplicativos para celular e tablet'],
  ['java', 'Java', 'Sistemas de empresa e Android'],
  ['cs', 'C#', 'Programas para Windows e jogos'],
  ['rs', 'Rust', 'Programas rápidos e seguros'],
  ['git', 'Git e GitHub', 'Versões e publicação do código']
];
// Infantil: 15 fases do robô. mapa, blocos, libera repetição, solução conferida nos testes
export const FASES = [
  [['r.x'], 2, 0, 'dd'], [['r...x'], 4, 0, 'dddd'], [['r..', '..x'], 3, 0, 'ddb'], [['r..', '...', '..x'], 4, 0, 'ddbb'], [['r*.', '..x'], 3, 0, 'ddb'],
  [['r#x', '...'], 4, 0, 'bddc'], [['x..', '#..', 'r..'], 4, 0, 'dcce'], [['r.*', '##.', 'x..'], 6, 0, 'ddbbee'], [['r#.x', '.#.#', '....'], 8, 0, 'bbddccd'], [['*..x', '.##.', 'r..*'], 10, 0, 'ccbbdddcc'],
  [['r....x'], 2, 1, '5(d)'], [['r', '.', '.', '.', 'x'], 2, 1, '4(b)'], [['r..', '#..', '##x'], 3, 1, '2(db)'], [['r*.*.*x'], 2, 1, '6(d)'], [['r...', '##*.', '##*.', '##x.'], 4, 1, '2(d)3(b)']
];
