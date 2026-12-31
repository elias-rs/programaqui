"""Confere as lições de Web dentro da mesma caixa que o programa usa, em um Chromium."""
import functools, http.server, json, os, pathlib, re, threading
from playwright.sync_api import sync_playwright

UI = pathlib.Path(__file__).parent.parent / 'ui'
PAI = '''async d => {
  const f = document.createElement('iframe');
  f.setAttribute('sandbox', 'allow-scripts allow-forms');
  f.style.cssText = 'width:800px;height:500px;border:0';
  const r = new Promise((s, x) => {
    const t = setTimeout(() => x(new Error('sem resposta')), 9000);
    addEventListener('message', function o(e) {
      if (e.source !== f.contentWindow) return;
      if (e.data.pronta) return f.contentWindow.postMessage({ abre: d }, '*');
      if (e.data.fim || e.data.falta !== undefined) { clearTimeout(t); removeEventListener('message', o); f.remove(); s(e.data); }
    });
  });
  f.src = '/caixa.html';
  document.body.append(f);
  return r;
}'''


def confere(U):
    ruins = []
    S = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(UI))
    S.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), S)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None)
        pg = b.new_page()
        pg.goto(f'http://127.0.0.1:{srv.server_port}/caixa.html')
        roda = lambda **k: pg.evaluate(PAI, k)
        for u in U:
            for l in u['L']:
                E = lambda *a: ruins.append(f"[web: {l['t']}] " + ' '.join(map(str, a)))
                for i, a in enumerate(l['aula'], 1):
                    c = a[1]
                    if c[0] == 'prog' and c[2] is None:
                        r = roda(js='\n'.join(c[1]), entradas=c[3])
                        if r.get('erro') or 'falta' in r:
                            E('aula', i, r.get('erro') or 'falta entrada')
                        a[1] = ['prog', c[1], r['saida'].rstrip().split('\n')]
                    elif c[0] == 'pagina':
                        r = roda(**c[1], fotos=True)
                        if r.get('erro'):
                            E('aula', i, r['erro'])
                        if not r['fotos'][0][0]:
                            E('aula', i, 'página vazia')
                if l.get('tipo') == 'pagina':
                    k = dict(fotos=True, acoes=l.get('acoes') or [], ver=l.get('ver') or [])
                    m, i = roda(**l['m'], **k), roda(**l['ini'], **k)
                    if m.get('erro'):
                        E('a solução falha', m['erro'])
                    if any(v is None for _, v in m['fotos'][-1][1]):
                        E('estilo sem elemento', m['fotos'][-1][1])
                    if m['fotos'] == i['fotos']:
                        E('o código inicial já passa')
                    if m['fotos'] != roda(**l['m'], **k)['fotos']:
                        E('a foto muda de uma vez para outra')
                    for q, (x, y) in enumerate(zip(m['fotos'], m['fotos'][1:])):
                        if x == y and not k['acoes'][q].startswith(('digita', 'espera')):
                            print('   aviso:', l['t'], '-', k['acoes'][q], 'não muda nada')
                elif l.get('tipo') == 'programa' and not l.get('node'):
                    for e, P in l.get('ex') or [[[], None]]:
                        r = roda(js=l['m'], entradas=e)
                        if r.get('erro') or 'falta' in r:
                            E('a solução falha', e, r.get('erro') or r['falta'])
                        elif P:
                            i = 0
                            for x in P:
                                j = r['saida'].find(x, i)
                                if j < 0:
                                    E('caso', e, 'não mostra', x, '|', r['saida'][:200])
                                    break
                                i = j + len(x)
                        else:
                            l['sai'] = r['saida'].rstrip()
                            if not l['sai']:
                                E('a solução não mostra nada')
                    if l['ini'].strip():
                        r = roda(js=l['ini'], entradas=[])
                        if not r.get('erro') and r['saida'].rstrip() == l.get('sai') and all(z in l['ini'] for z in l.get('usa') or []):
                            E('o código inicial já passa')
        b.close()
    srv.shutdown()
    return ruins
