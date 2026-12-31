# Executa o trecho da aula e anota linha, variáveis e saída de cada passo
import sys, json, inspect
def _curto(v, f=0):
    if isinstance(v, (int, float, str, bool)) or v is None:
        r = repr(v)
    elif isinstance(v, list): r = '[' + ', '.join(_curto(x, 1) for x in v) + ']'
    elif isinstance(v, tuple): r = '(' + ', '.join(_curto(x, 1) for x in v) + ')'
    elif isinstance(v, dict): r = '{' + ', '.join(f'{_curto(a, 1)}: {_curto(b, 1)}' for a, b in v.items()) + '}'
    elif isinstance(v, (set, frozenset)): r = '{' + ', '.join(sorted(_curto(x, 1) for x in v)) + '}'
    elif hasattr(v, '__dict__') and type(v).__module__ == '__main__':
        r = type(v).__name__ + ('' if f else '(' + ', '.join(f'{a}={_curto(b, 1)}' for a, b in vars(v).items()) + ')')
    else: r = repr(v)
    return r if len(r) <= 30 else r[:28] + '…'
def _pula(k, v):
    return k.startswith('__') or inspect.ismodule(v) or inspect.isroutine(v) or inspect.isclass(v) or type(v).__module__.startswith('tkinter') or hasattr(v, 'gi_frame') or hasattr(v, 'write') or type(v).__name__ in ('TypeVar', 'Logger', 'property', 'map', 'filter', 'zip')
def traca(cod, maxi=16):
    s = _S0 = Sessao('', [])
    P, est = [], {'l': None, 'n': 0}
    def anota(fr):
        d = {k: _curto(v) for k, v in list(fr.f_locals.items()) if not _pula(k, v)}
        t = ''.join(s.s.t); novo = t[est['n']:]; est['n'] = len(t)
        if est['l'] is not None and len(P) < 400:
            P.append([est['l'] - 1, dict(list(d.items())[-4:]), novo.rstrip('\n')])
    def tr(fr, ev, arg):
        if fr.f_code.co_filename != 'programa.py' : return None
        if fr.f_code.co_name in ('<genexpr>', '<lambda>', '<listcomp>', '__repr__', '__str__', '__lt__', '__eq__') : return None
        if ev == 'line':
            anota(fr); est['l'] = fr.f_lineno
        elif ev == 'return':
            anota(fr); est['l'] = None
        return tr
    s.cod = cod
    def vai():
        c = compile(cod, 'programa.py', 'exec'); sys.settrace(tr)
        try: exec(c, s.m.__dict__)
        finally: sys.settrace(None)
    s.faz(vai)
    t = ''.join(s.s.t)[est['n']:]
    if est['l'] is not None: P.append([est['l'] - 1, P[-1][1] if P else {}, t.rstrip('\n')])
    elif t and P: P[-1][2] = (P[-1][2] + '\n' + t.rstrip('\n')).strip('\n')
    # menos passos: junta os que só definem função e classe e corta repetições longas
    L = cod.split('\n')
    Q = []
    for p in P:
        ln = L[p[0]].strip() if p[0] < len(L) else ''
        if Q and Q[-1][0] == p[0] and not p[2]: Q[-1] = p; continue
        Q.append(p)
    if len(Q) > maxi:
        corte = Q[:maxi - 1]; resto = '\n'.join(x[2] for x in Q[maxi - 1:] if x[2]); fim = Q[-1]; corte.append([fim[0], fim[1], resto]); Q = corte
    return json.dumps({'P': Q, 'erro': s.erro, 'jan': _tk._quadro()})
