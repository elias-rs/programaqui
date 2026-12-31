// O Python roda aqui, longe da tela: um programa que não termina nunca trava a janela.
import { loadPyodide } from './pyodide.mjs';
const texto = n => fetch(new URL(n, import.meta.url)).then(r => r.text());
const py = (async () => {
  const [p, tk, base] = await Promise.all([loadPyodide({ indexURL: new URL('.', import.meta.url).href }), texto('tk.py'), texto('base.py')]);
  const pasta = p.runPython('import sys, os; [x for x in sys.path if x.endswith("site-packages")][0]');
  p.FS.mkdirTree(pasta + '/tkinter');
  p.FS.writeFile(pasta + '/tkinter/__init__.py', tk);
  p.runPython('import importlib; importlib.invalidate_caches()');
  p.runPython(base);
  return p;
})();
py.then(
  p => postMessage({ pronto: p.runPython('sys.version.split()[0]') }),
  e => postMessage({ falhou: String(e) })
);
onmessage = async e => {
  const { id, faz = 'roda', ...d } = e.data;
  try {
    const p = await py,
      f = (n, ...a) => JSON.parse(p.globals.get(n)(...a.map(x => (x && typeof x === 'object' ? p.toPy(x) : x))));
    const r =
      faz === 'roda'
        ? f('_roda', d.cod, d.entradas || [], d.semente || 7, d.testes || [], d.arquivos || {})
        : faz === 'janela'
          ? f('_janela', d.evs)
          : faz === 'responde'
            ? f('_responde', d.r)
            : f('_confere', d.cod, d.modelo, d.casos || [], d.acoes || [], d.arquivos || {}, d.usa || []);
    postMessage({ id, r });
  } catch (x) {
    postMessage({ id, falhou: String(x) });
  }
};
