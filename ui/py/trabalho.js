// O Python roda aqui, longe da tela: um programa que não termina nunca trava a janela.
import { loadPyodide } from './pyodide.mjs';
const PRONTO = `
import sys, io, builtins, random, time, traceback, json
class _Falta(BaseException):
    pass
class _Saida(io.TextIOBase):
    def __init__(self):
        self.t = []
        self.n = 0
    def writable(self):
        return True
    def write(self, s):
        self.t.append(s)
        self.n += len(s)
        if self.n > 200000:
            raise MemoryError('saida')
        return len(s)
def _roda(cod, entradas, semente, testes):
    s = _Saida()
    fila = list(entradas)
    def _pergunta(p=''):
        s.write(str(p))
        if not fila:
            raise _Falta()
        r = fila.pop(0)
        s.write(r + '\\n')
        return r
    velho = (sys.stdout, sys.stderr, builtins.input, time.sleep)
    v = {'__name__': '__main__', '__builtins__': builtins}
    r = {'falta': False, 'erro': None, 'testes': []}
    sys.stdout = sys.stderr = s
    builtins.input = _pergunta
    time.sleep = lambda t: None
    random.seed(semente)
    try:
        exec(compile(cod, 'programa.py', 'exec'), v)
    except _Falta:
        r['falta'] = True
    except SystemExit:
        pass
    except BaseException as e:
        q = getattr(e, 'lineno', None) if isinstance(e, SyntaxError) else None
        if q is None:
            for f in traceback.extract_tb(e.__traceback__):
                if f.filename == 'programa.py':
                    q = f.lineno
        r['erro'] = {'tipo': type(e).__name__, 'msg': str(getattr(e, 'msg', None) or e), 'linha': q, 'nome': getattr(e, 'name', None) if isinstance(e, NameError) else None}
    finally:
        sys.stdout, sys.stderr, builtins.input, time.sleep = velho
    saida = ''.join(s.t)
    r['saida'] = saida
    if testes and not r['falta']:
        amb = dict(v)
        amb.update(saida=saida, linhas=[l.rstrip() for l in saida.strip().split('\\n')], codigo=cod, v=v)
        for t in testes:
            try:
                ok = r['erro'] is None and bool(eval(t, amb))
            except Exception:
                ok = False
            r['testes'].append(ok)
    return json.dumps(r)
`;
const py = (async () => {
  const p = await loadPyodide({ indexURL: new URL('.', import.meta.url).href });
  p.runPython(PRONTO);
  return p;
})();
py.then(
  p => postMessage({ pronto: p.runPython('sys.version.split()[0]') }),
  e => postMessage({ falhou: String(e) })
);
onmessage = async e => {
  const { id, cod, entradas = [], semente = 7, testes = [] } = e.data;
  try {
    const f = (await py).globals.get('_roda');
    postMessage({ id, r: JSON.parse(f(cod, (await py).toPy(entradas), semente, (await py).toPy(testes))) });
  } catch (x) {
    postMessage({ id, falhou: String(x) });
  }
};
