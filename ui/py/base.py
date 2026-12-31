"""Executa o código da pessoa: saída, perguntas, arquivos, janelas e conferência das lições."""
import base64, builtins, io, json, logging, os, random, re, shutil, sys, time, tokenize, traceback, types
import tkinter as _tk

PASTA = '/home/programa'


class _Falta(BaseException):
    pass


class _Saida(io.TextIOBase):
    def __init__(self):
        self.t, self.limpa, self.n = [], [], 0

    def writable(self):
        return True

    def write(self, s, eco=False):
        self.t.append(s)
        if not eco:
            self.limpa.append(s)
        self.n += len(s)
        if self.n > 200000:
            raise MemoryError('saida')
        return len(s)

    def __str__(self):
        return ''.join(self.t)


class Sessao:
    def __init__(self, cod, entradas=(), semente=7, arquivos=None, respostas=()):
        self.cod, self.entradas, self.semente, self.arquivos = cod, list(entradas), semente, dict(arquivos or {})
        self.respostas, self.eventos, self.erro, self.falta, self.pergunta = list(respostas), [], None, False, None
        self.comeca()

    def comeca(self):
        os.chdir('/')
        shutil.rmtree(PASTA, ignore_errors=True)
        os.makedirs(PASTA, exist_ok=True)
        os.chdir(PASTA)
        for n, t in self.arquivos.items():
            if '/' in n:
                os.makedirs(os.path.dirname(n), exist_ok=True)
            with open(n, 'w', encoding='utf-8') as f:
                f.write(t)
        for n, m in list(sys.modules.items()):
            if str(getattr(m, '__file__', '') or '').startswith(PASTA):
                del sys.modules[n]
        import importlib
        importlib.invalidate_caches()
        if PASTA not in sys.path:
            sys.path.insert(0, PASTA)
        for h in list(logging.root.handlers):
            logging.root.removeHandler(h)
        logging.root.setLevel(logging.WARNING)
        _tk._zera(self.respostas)
        self.s, self.fila, self.erro, self.falta, self.pergunta = _Saida(), list(self.entradas), None, False, None
        self.m = types.ModuleType('__main__')
        self.m.__dict__['__builtins__'] = builtins
        random.seed(self.semente)
        self.faz(lambda: exec(compile(self.cod, 'programa.py', 'exec'), self.m.__dict__))

    def le(self, p=''):
        self.s.write(str(p), True)
        if not self.fila:
            raise _Falta()
        r = self.fila.pop(0)
        self.s.write(r + '\n', True)
        return r

    def faz(self, f):
        velho = (sys.stdout, sys.stderr, builtins.input, time.sleep, sys.modules.get('__main__'), sys.argv)
        sys.stdout = sys.stderr = self.s
        builtins.input, time.sleep, sys.argv = self.le, lambda t: None, ['programa.py']
        sys.modules['__main__'] = self.m
        try:
            f()
        except _Falta:
            self.falta = True
        except _tk.FimLaco:
            pass
        except _tk.Falta as e:
            self.pergunta = e.dados
        except SystemExit:
            pass
        except BaseException as e:
            q = getattr(e, 'lineno', None) if isinstance(e, SyntaxError) else None
            arq = 'programa.py'
            if q is None:
                for x in traceback.extract_tb(e.__traceback__):
                    if x.filename == 'programa.py':
                        q = x.lineno
            elif e.filename and e.filename != 'programa.py':
                arq = os.path.basename(e.filename)
            self.erro = {'tipo': type(e).__name__, 'msg': str(getattr(e, 'msg', None) or e), 'linha': q, 'arq': arq, 'nome': getattr(e, 'name', None) if isinstance(e, NameError) else None}
        finally:
            sys.stdout, sys.stderr, builtins.input, time.sleep = velho[:4]
            sys.modules['__main__'], sys.argv = velho[4:]

    def age(self, evs):
        """Aplica acontecimentos da janela. Se um deles abrir uma pergunta, para ali"""
        for e in evs:
            if self.pergunta or self.erro:
                break
            self.eventos.append(e)
            self.faz(lambda: _tk._age(e))

    def responde(self, r):
        """A resposta entra na lista e tudo é refeito desde o começo, na mesma ordem"""
        self.respostas.append(r)
        evs, self.eventos = self.eventos, []
        self.comeca()
        self.age(evs)

    def novos(self):
        r = {}
        for d, _, L in os.walk(PASTA):
            for n in L:
                p = os.path.relpath(os.path.join(d, n), PASTA)
                if '__pycache__' in p:
                    continue
                try:
                    t = open(os.path.join(d, n), encoding='utf-8').read()
                except UnicodeDecodeError:
                    b = open(os.path.join(d, n), 'rb').read()
                    t = f'({len(b)} bytes)'
                    if n.endswith('.wav') and len(b) < 900000:
                        r[p] = 'som:' + base64.b64encode(b).decode()
                        continue
                if self.arquivos.get(p) != t:
                    r[p] = t[:20000]
        return r

    def diz(self, tudo=True):
        r = {'erro': self.erro, 'jan': _tk._quadro(), 'pergunta': self.pergunta, 'saida': str(self.s)}
        if tudo:
            r.update(falta=self.falta, novos=self.novos(), testes=[])
        return r


_S = None


def _roda(cod, entradas, semente, testes, arquivos):
    global _S
    _S = s = Sessao(cod, entradas, semente, arquivos)
    r = s.diz()
    if testes and not s.falta:
        amb = dict(s.m.__dict__)
        saida = str(s.s)
        amb.update(saida=saida, linhas=[x.rstrip() for x in saida.strip().split('\n')], codigo=cod, v=s.m.__dict__)
        for t in testes:
            try:
                r['testes'].append(s.erro is None and bool(eval(t, amb)))
            except Exception:
                r['testes'].append(False)
    return json.dumps(r)


def _pasta():
    return sorted((e.name, e.stat().st_mtime_ns, e.stat().st_size) for e in os.scandir(PASTA) if e.name != '__pycache__')


def _janela(evs):
    # Os arquivos só viajam quando algum mudou
    a = _pasta()
    _S.age(evs)
    r = _S.diz(False)
    if _pasta() != a:
        r['novos'] = _S.novos()
    return json.dumps(r)


def _responde(x):
    _S.responde(x)
    return json.dumps(_S.diz())


def _norma(t):
    t = re.sub(r'in \d+\.\d+s', 'in 0s', re.sub(r'0x[0-9a-f]+', '0x', t))
    return [re.sub(r'\s+', ' ', x).strip().lower() for x in t.strip().split('\n') if x.strip()]


def _sem_coment(cod):
    try:
        L = cod.split('\n')
        for k in reversed(list(tokenize.generate_tokens(io.StringIO(cod).readline))):
            if k.type == tokenize.COMMENT:
                i = k.start[0] - 1
                L[i] = L[i][:k.start[1]]
        return '\n'.join(L)
    except Exception:
        return cod


def _executa(cod, entradas, acoes, arquivos):
    s = Sessao(cod, entradas, 7, arquivos, [a[9:] for a in acoes if a.startswith('responde ')])
    fotos, falha = [_tk._retrato()], ''
    for a in acoes:
        if a.startswith('responde ') or s.erro:
            continue
        try:
            e = _tk._roteiro(a)
        except (LookupError, ValueError) as x:
            falha = str(x)
            break
        s.age([e])
        fotos.append(_tk._retrato())
    return {'s': s, 'saida': _norma(''.join(s.s.limpa)), 'fotos': json.loads(json.dumps(fotos)), 'falha': falha, 'avisos': [[a['tipo'], a['titulo'].strip().lower(), a['msg'].strip().lower()] for a in _tk._m.avisos], 'arqs': {k: [str(len(t))] if t.startswith('som:') else _norma(t) for k, t in s.novos().items()}}


def _confere(cod, modelo, casos, acoes, arquivos, usa):
    """Compara o que a pessoa fez com a solução, sempre pelo resultado"""
    r = []
    ruim = None
    for ent in casos or [[]]:
        a, b = _executa(cod, ent, acoes, arquivos), _executa(modelo, ent, acoes, arquivos)
        s = a['s']
        if s.erro:
            r.append(['Executa sem erro', False, '' if not ent else 'Com a entrada ' + ', '.join(ent)])
            return json.dumps(r)
        com = f'Com a entrada {", ".join(ent)}: ' if ent else ''
        if s.falta and not b['s'].falta:
            ruim = ['O resultado é o pedido', False, com + 'o programa faz perguntas demais.']
        elif a['saida'] != b['saida'] and not ruim:
            i = next((i for i, (x, y) in enumerate(zip(a['saida'] + [None] * 99, b['saida'])) if x != y), len(b['saida']))
            q = [x for x in ''.join(b['s'].s.limpa).split('\n') if x.strip()]
            t = [x for x in ''.join(s.s.limpa).split('\n') if x.strip()]
            ruim = ['O resultado é o pedido', False, com + (f'era para aparecer “{q[i].strip()}”' + (f', e apareceu “{t[i].strip()}”.' if i < len(t) else '.') if i < len(q) else f'sobrou “{t[i].strip()}”.')]
    if b['saida'] or a['saida'] or not b['fotos'][0]:
        r.append(ruim or ['O resultado é o pedido', True, ''])
    if b['fotos'][0]:
        ok = a['fotos'][0] == b['fotos'][0]
        r.append(['A janela tem o que foi pedido', ok, '' if ok else _difere(a['fotos'][0], b['fotos'][0])])
        if acoes:
            ok = not a['falha'] and a['fotos'] == b['fotos'] and a['avisos'] == b['avisos']
            r.append(['Ela reage como pedido', ok, a['falha']])
    if b['arqs']:
        n = [k for k in b['arqs'] if a['arqs'].get(k) != b['arqs'][k]]
        r.append(['O arquivo saiu certo', not n, '' if not n else (f'O arquivo {n[0]} ficou diferente do pedido.' if n[0] in a['arqs'] else f'Falta criar o arquivo {n[0]}.')])
    lim = _sem_coment(cod)
    for u in usa:
        ok = bool(re.search((r'\b' if u[0].isalnum() or u[0] == '_' else '') + re.escape(u) + (r'\b' if u[-1].isalnum() or u[-1] == '_' else ''), lim))
        r.append([f'Usa {u}', ok, ''])
    return json.dumps(r)


_NOMES = {'Label': 'texto', 'Button': 'botão', 'Entry': 'caixa de texto', 'Text': 'área de texto', 'Checkbutton': 'caixa de marcar', 'Radiobutton': 'opção', 'Listbox': 'lista', 'Scale': 'controle deslizante', 'Canvas': 'área de desenho', 'Frame': 'quadro', 'Menu': 'menu', 'Combobox': 'lista de opções', 'Spinbox': 'caixa de número', 'LabelFrame': 'quadro com título', 'Progressbar': 'barra de progresso'}


def _difere(a, b):
    def achata(L):
        r = []
        for x in L:
            r.append(x)
            r += achata(x[-1])
        return r
    if not a:
        return 'Falta criar a janela.'
    if a[0][3 if a[0][3] != 'desligado' else 4] != b[0][3 if b[0][3] != 'desligado' else 4]:
        return f'O título da janela deve ser “{b[0][3]}”.'
    A, B = achata(a)[1:], achata(b)[1:]
    for i, y in enumerate(B):
        if i >= len(A):
            return f'Falta {_NOMES.get(y[0], y[0])}' + (f' “{y[1]}”.' if y[1] else '.')
        x = A[i]
        if x[0] != y[0]:
            return f'Na posição {i + 1} era para ter {_NOMES.get(y[0], y[0])}' + (f' “{y[1]}”.' if y[1] else '.')
        if x[1] != y[1]:
            return f'{_NOMES.get(y[0], y[0]).capitalize()} com texto “{x[1]}”: era para ser “{y[1]}”.'
        if x[2] != y[2]:
            return 'O desenho está diferente: confira formas, ordem e coordenadas.' if y[0] == 'Canvas' else f'O valor de {_NOMES.get(y[0], y[0])} está diferente.'
    return 'Sobrou alguma coisa na janela.' if len(A) > len(B) else 'Confira o estado de cada parte.'
