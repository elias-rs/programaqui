// Confere todas as lições e monta os arquivos que o programa lê.
// Uso, na pasta do projeto: node licoes/confere.mjs   (precisa de Node 20 ou mais novo e de Python 3)
// Cada exemplo é executado, cada solução passa pela conferência e o código inicial não pode passar.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url)),
  UI = path.join(AQUI, '..', 'ui');
const { loadPyodide } = await import(pathToFileURL(path.join(UI, 'py', 'pyodide.mjs')));
const { prepara, confere } = await import(pathToFileURL(path.join(UI, 'nucleo', 'git.js')));
const le = n => fs.readFileSync(path.join(UI, 'py', n), 'utf8');
const p = await loadPyodide({ indexURL: path.join(UI, 'py') + path.sep });
const site = p.runPython('import sys; [x for x in sys.path if x.endswith("site-packages")][0]');
p.FS.mkdirTree(site + '/tkinter');
p.FS.writeFile(site + '/tkinter/__init__.py', le('tk.py'));
p.runPython('import importlib; importlib.invalidate_caches()');
p.runPython(le('base.py'));
p.runPython(fs.readFileSync(path.join(AQUI, 'traco.py'), 'utf8'));
const f = (n, ...a) => JSON.parse(p.globals.get(n)(...a.map(x => (x && typeof x === 'object' ? p.toPy(x) : x))));
let n = 0,
  ruins = 0;
const python = (l, E) => {
  l.aula = l.aula.map(([fala, c], i) => {
    const t = f('traca', c);
    if (t.erro && !/raise|erro|Erro/.test(c)) E('aula', i + 1, t.erro.msg);
    if (c.split('\n').some(x => x.length > 62) || c.split('\n').length > 15) E('aula', i + 1, 'não cabe na tela');
    return [fala, t.jan && t.jan.j.length ? ['janela', c.split('\n'), t.P, t.jan] : ['codigo', c.split('\n'), t.P]];
  });
  if (l.m === undefined) return 'logica';
  l.ini = l.ini || '';
  const usa = [l.casos, l.acoes || [], l.arquivos, l.usa || []];
  f('_confere', l.m, l.m, ...usa).forEach(q => q[1] || E('a solução não passa:', q.join(' | ')));
  if (l.ini.trim() && f('_confere', l.ini, l.m, ...usa).every(q => q[1])) E('o código inicial já passa');
  return 'codigo';
};
const git = (l, E) => {
  l.aula = l.aula.map(([fala, c], i) => {
    const L = c.split('\n');
    if (L.some(x => x[0] === '$')) {
      const prep = L.filter(x => x[0] === '%').map(x => x.slice(2)),
        t = prepara(prep);
      if (t.falhou) E('aula', i + 1, 'o preparo falhou');
      const C = L.filter(x => x[0] === '$').map(x => [x.replace(/^\$!? /, ''), x[1] === '!']);
      for (const [x, falha] of C) {
        t.falhou = false;
        t.faz(x);
        if (t.falhou !== falha) E('aula', i + 1, x);
      }
      return [fala, ['terminal', prep, C.map(x => x[0])]];
    }
    return [fala, L.every(x => /^- /.test(x)) ? ['passos', L.map(x => x.slice(2))] : ['codigo', L, []]];
  });
  if (l.m === undefined) return 'logica';
  l.cmds = l.m.split('\n').filter(x => x.trim());
  delete l.m;
  const faz = () => {
    const t = prepara(l.prep);
    l.cmds.forEach(c => t.faz(c));
    return t;
  };
  confere(faz(), faz(), l.usa || []).forEach(q => q[1] || E('a solução não passa:', q.join(' | ')));
  if (confere(prepara(l.prep), faz(), l.usa || []).every(q => q[1])) E('já começa pronta');
  return 'git';
};
for (const [arq, nome] of Object.entries({ 'imperativa.txt': 'imperativa', 'avancada.txt': 'avancada', 'objetos.txt': 'objetos', 'estruturas.txt': 'estruturas', 'janelas.txt': 'janelas', 'jogos.txt': 'jogos', 'git.txt': 'git' })) {
  const U = JSON.parse(execFileSync(process.platform === 'win32' ? 'python' : 'python3', ['-c', 'import compila, json, sys; sys.stdout.reconfigure(encoding="utf-8"); print(json.dumps(compila.le(sys.argv[1])))', arq], { cwd: AQUI, maxBuffer: 1e8, encoding: 'utf8' }));
  for (const u of U)
    for (const l of u.L) {
      n++;
      const E = (...x) => (ruins++, console.log(`[${l.t}]`, ...x));
      if (l.aula.some(a => a[0].length > 260)) E('fala longa demais');
      l.tipo = (nome === 'git' ? git : python)(l, E);
      for (const k in l) if (k !== 'ini' && (l[k] === '' || l[k] === false || l[k] === null || (typeof l[k] === 'object' && !Object.keys(l[k]).length))) delete l[k];
      if (!l.at && l.tipo === 'logica') E('sem prática');
    }
  fs.writeFileSync(path.join(UI, 'dados', nome + '.js'), `// Gerado de licoes/${arq} por confere.mjs: mude o texto lá, e não aqui\nexport default ${JSON.stringify(U)};\n`);
}
console.log(`${n} lições, ${ruins} problemas`);
process.exit(ruins ? 1 : 0);
