"""tkinter para o Programaqui: a parte mais usada do tkinter de verdade, desenhada pela tela do programa.
O mesmo código funciona no Python instalado no computador."""
import sys as _sys

END, INSERT, ACTIVE = 'end', 'insert', 'active'
LEFT, RIGHT, TOP, BOTTOM = 'left', 'right', 'top', 'bottom'
X, Y, BOTH, NONE = 'x', 'y', 'both', 'none'
N, S, E, W, NE, NW, SE, SW, NSEW, NS, EW, CENTER = 'n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw', 'nsew', 'ns', 'ew', 'center'
NORMAL, DISABLED, HIDDEN = 'normal', 'disabled', 'hidden'
HORIZONTAL, VERTICAL = 'horizontal', 'vertical'
SINGLE, BROWSE, MULTIPLE, EXTENDED = 'single', 'browse', 'multiple', 'extended'
FLAT, RAISED, SUNKEN, GROOVE, RIDGE, SOLID = 'flat', 'raised', 'sunken', 'groove', 'ridge', 'solid'
WORD, CHAR, YES, NO, TRUE, FALSE = 'word', 'char', True, False, True, False
TkVersion = 8.6


class TclError(Exception):
    pass


class FimLaco(BaseException):
    """mainloop: o código para aqui e a janela continua viva"""


class Falta(BaseException):
    """Uma caixa de pergunta espera a resposta da pessoa"""

    def __init__(self, dados):
        self.dados = dados


class _Mundo:
    def __init__(self):
        self.janelas, self.n, self.agora, self.filas, self.vars = [], 0, 0, [], 0
        self.w, self.foco, self.respostas, self.usadas, self.avisos, self.bipes = {}, None, [], 0, [], 0
        self.clip = ''

    def id(self):
        self.n += 1
        return self.n


_m = _Mundo()


def _zera(respostas=()):
    global _m
    _m = _Mundo()
    _m.respostas = list(respostas)


def _raiz():
    if not _m.janelas:
        Tk()
    return _m.janelas[0]


class Event:
    def __init__(self, **k):
        self.x = self.y = self.x_root = self.y_root = self.delta = self.num = 0
        self.keysym = self.char = ''
        self.keycode = 0
        self.widget = None
        self.__dict__.update(k)


class Variable:
    _pad = ''

    def __init__(self, master=None, value=None, name=None):
        _raiz()
        _m.vars += 1
        self._name = name or f'PY_VAR{_m.vars}'
        self._v = self._pad if value is None else value
        self._t = []

    def _le(self, v):
        return v

    def get(self):
        return self._le(self._v)

    def set(self, v):
        self._v = v
        for f in list(self._t):
            f(self._name, '', 'write')

    def trace_add(self, modo, f):
        self._t.append(f)
        return f'traco{len(self._t)}'

    def trace(self, modo, f):
        return self.trace_add(modo, f)

    def __str__(self):
        return self._name


class StringVar(Variable):
    def _le(self, v):
        return str(v)


class IntVar(Variable):
    _pad = 0

    def _le(self, v):
        try:
            return int(float(v))
        except (TypeError, ValueError):
            raise TclError(f'expected integer but got "{v}"') from None


class DoubleVar(Variable):
    _pad = 0.0

    def _le(self, v):
        try:
            return float(v)
        except (TypeError, ValueError):
            raise TclError(f'expected floating-point number but got "{v}"') from None


class BooleanVar(Variable):
    _pad = False

    def _le(self, v):
        return bool(v)


_APELIDOS = {'bg': 'background', 'fg': 'foreground', 'bd': 'borderwidth'}


def _limpa(k):
    return {_APELIDOS.get(a, a).rstrip('_') if a != 'from_' else 'from': b for a, b in k.items()}


def _evento(s):
    """'<Control-s>' vira ('tecla', 'Control-s')"""
    if not (s.startswith('<') and s.endswith('>')):
        return s
    s = s[1:-1]
    p = [x for x in s.split('-') if x not in ('KeyPress', 'Key', 'Button', 'ButtonPress', 'Any')]
    if s in ('Key', 'KeyPress', 'Any-KeyPress'):
        return '*tecla'
    if s in ('Button', 'ButtonPress'):
        return '*botao'
    if p and p[-1] in '12345' and 'ButtonRelease' not in p:
        return 'Button-' + ('Double-' if 'Double' in p else '') + p[-1]
    if s == 'ButtonRelease':
        return 'ButtonRelease-1'
    return '-'.join(p) if p else s


class Misc:
    _tipo = 'Misc'
    _padrao = {}

    def __init__(self, master=None, cnf=None, **k):
        if master is None and self._tipo not in ('Tk',):
            master = _raiz()
        if isinstance(master, dict) or isinstance(master, str):
            raise TclError(f'o primeiro valor de {self._tipo} é a janela ou o quadro onde ele fica')
        self.master = master
        self._id = _m.id()
        _m.w[self._id] = self
        self.filhos, self.geo, self.b = [], None, {}
        self.colunas, self.linhas = {}, {}
        self.vivo = True
        self.o = dict(self._padrao)
        if cnf:
            k = {**cnf, **k}
        self.o.update(_limpa(k))
        self.o.pop('name', None)
        if master is not None:
            master.filhos.append(self)
        self.tk = self

    # opções
    def configure(self, cnf=None, **k):
        if cnf:
            k = {**cnf, **k}
        self.o.update(_limpa(k))

    config = configure

    def cget(self, k):
        k = _APELIDOS.get(k, k)
        return self.o.get(k, '')

    def __getitem__(self, k):
        return self.cget(k)

    def __setitem__(self, k, v):
        self.configure(**{k: v})

    def keys(self):
        return list(self.o)

    # posição
    def _poe(self, tipo, k):
        for a in self.master.filhos:
            if a is not self and a.geo and a.vivo and a.geo[0] != tipo and 'place' not in (tipo, a.geo[0]):
                raise TclError(f'não misture pack e grid no mesmo lugar: use só {a.geo[0]} aqui')
        self.geo = (tipo, {**(self.geo[1] if self.geo and self.geo[0] == tipo else {}), **k})
        self.master.filhos.remove(self) if tipo == 'pack' else None
        self.master.filhos.append(self) if tipo == 'pack' else None

    def pack(self, cnf=None, **k):
        self._poe('pack', {**(cnf or {}), **k})

    def grid(self, cnf=None, **k):
        k = {**(cnf or {}), **k}
        if 'row' not in k and not self.geo:
            usadas = [a.geo[1].get('row', 0) for a in self.master.filhos if a.geo and a.geo[0] == 'grid']
            k['row'] = max(usadas) + 1 if usadas else 0
        self._poe('grid', k)

    def place(self, cnf=None, **k):
        self._poe('place', {**(cnf or {}), **k})

    pack_configure, grid_configure, place_configure = pack, grid, place

    def _solta(self):
        self.geo = None

    pack_forget = grid_forget = grid_remove = place_forget = _solta

    def columnconfigure(self, i, weight=0, minsize=0, **k):
        for a in i if isinstance(i, (tuple, list)) else (i,):
            self.colunas[a] = (weight, minsize)

    def rowconfigure(self, i, weight=0, minsize=0, **k):
        for a in i if isinstance(i, (tuple, list)) else (i,):
            self.linhas[a] = (weight, minsize)

    grid_columnconfigure, grid_rowconfigure = columnconfigure, rowconfigure

    def pack_propagate(self, v=None):
        self.o['propaga'] = v

    grid_propagate = pack_propagate

    def winfo_children(self):
        return [a for a in self.filhos if a.vivo]

    def winfo_exists(self):
        return int(self.vivo)

    def winfo_toplevel(self):
        a = self
        while a._tipo not in ('Tk', 'Toplevel'):
            a = a.master
        return a

    def winfo_width(self):
        if self._tipo in ('Tk', 'Toplevel') and self.o.get('geometry'):
            return int(self.o['geometry'].split('+')[0].split('x')[0])
        return int(self.o.get('width') or 200)

    def winfo_height(self):
        if self._tipo in ('Tk', 'Toplevel') and self.o.get('geometry'):
            return int(self.o['geometry'].split('+')[0].split('x')[1])
        return int(self.o.get('height') or 200)

    winfo_reqwidth, winfo_reqheight = winfo_width, winfo_height

    def winfo_screenwidth(self):
        return 1366

    def winfo_screenheight(self):
        return 768

    # acontecimentos
    def bind(self, seq=None, func=None, add=None):
        e = _evento(seq)
        self.b.setdefault(e, [])
        if add != '+':
            self.b[e] = []
        self.b[e].append(func)
        return e

    def bind_all(self, seq=None, func=None, add=None):
        return self.winfo_toplevel().bind(seq, func, add)

    def unbind(self, seq, f=None):
        self.b.pop(_evento(seq), None)

    def event_generate(self, seq, **k):
        self._solta_evento(_evento(seq), Event(widget=self, **k))

    def _solta_evento(self, nome, ev):
        for f in list(self.b.get(nome, ())):
            if f(ev) == 'break':
                return 'break'

    def after(self, ms, func=None, *a):
        if func is None:
            return None
        i = f'after#{_m.id()}'
        _m.filas.append([_m.agora + max(1, int(ms)), _m.n, i, func, a])
        return i

    def after_idle(self, func, *a):
        return self.after(1, func, *a)

    def after_cancel(self, i):
        _m.filas[:] = [f for f in _m.filas if f[2] != i]

    def focus_set(self):
        _m.foco = self._id

    focus = focus_force = focus_set

    def focus_get(self):
        return _m.w.get(_m.foco)

    def bell(self):
        _m.bipes += 1

    def update(self):
        pass

    update_idletasks = lift = tkraise = grab_set = grab_release = wait_window = lambda self, *a, **k: None

    def clipboard_clear(self):
        _m.clip = ''

    def clipboard_append(self, t):
        _m.clip += t

    def clipboard_get(self):
        return _m.clip

    def mainloop(self, n=0):
        raise FimLaco()

    def quit(self):
        self.winfo_toplevel().destroy()

    def destroy(self):
        for a in list(self.filhos):
            a.destroy()
        self.vivo = False
        self.geo = None
        if self.master is not None and self in self.master.filhos:
            self.master.filhos.remove(self)
        if self in _m.janelas:
            _m.janelas.remove(self)
            if self._tipo == 'Tk':
                _m.filas.clear()
                _m.janelas.clear()

    def _texto(self):
        v = self.o.get('textvariable')
        return str(v.get()) if v is not None else str(self.o.get('text', ''))

    def _valor(self):
        return None


class _Janela(Misc):
    def __init__(self, master=None, **k):
        super().__init__(master, **k)
        self.o.setdefault('title', 'tk')
        self.prot = {}
        self.geo = ('janela', {})
        _m.janelas.append(self)

    def title(self, t=None):
        if t is None:
            return self.o['title']
        self.o['title'] = str(t)

    def geometry(self, g=None):
        if g is None:
            return self.o.get('geometry', '200x200+0+0')
        self.o['geometry'] = g

    def resizable(self, a=None, b=None):
        self.o['resizable'] = (a, b)

    def minsize(self, a=1, b=1):
        self.o['minsize'] = (a, b)

    def maxsize(self, a=1, b=1):
        pass

    def protocol(self, nome, f):
        self.prot[nome] = f

    def state(self, s=None):
        return 'normal'

    def withdraw(self):
        self.o['escondida'] = True

    def deiconify(self):
        self.o['escondida'] = False

    iconbitmap = iconphoto = attributes = wm_attributes = transient = overrideredirect = lambda self, *a, **k: None


class Tk(_Janela):
    _tipo = 'Tk'

    def __init__(self, *a, **k):
        super().__init__(None)


class Toplevel(_Janela):
    _tipo = 'Toplevel'


class Frame(Misc):
    _tipo = 'Frame'


class LabelFrame(Misc):
    _tipo = 'LabelFrame'


class Label(Misc):
    _tipo = 'Label'


class Message(Misc):
    _tipo = 'Label'


class Button(Misc):
    _tipo = 'Button'

    def invoke(self):
        f = self.o.get('command')
        if self.o.get('state') != 'disabled' and f:
            return f()

    def flash(self):
        pass


class _Marca(Misc):
    def _var(self):
        v = self.o.get('variable')
        if v is None:
            v = self.o['variable'] = IntVar()
        return v

    def _chama(self):
        f = self.o.get('command')
        if f:
            f()


class Checkbutton(_Marca):
    _tipo = 'Checkbutton'
    _padrao = {'onvalue': 1, 'offvalue': 0}

    def _valor(self):
        return self._var().get() == self.o['onvalue']

    def invoke(self):
        if self.o.get('state') != 'disabled':
            self._var().set(self.o['offvalue'] if self._valor() else self.o['onvalue'])
            self._chama()

    def select(self):
        self._var().set(self.o['onvalue'])

    def deselect(self):
        self._var().set(self.o['offvalue'])

    toggle = invoke


class Radiobutton(_Marca):
    _tipo = 'Radiobutton'

    def _valor(self):
        return str(self._var().get()) == str(self.o.get('value', ''))

    def invoke(self):
        if self.o.get('state') != 'disabled':
            self._var().set(self.o.get('value', ''))
            self._chama()

    select = invoke


class Entry(Misc):
    _tipo = 'Entry'

    def __init__(self, master=None, cnf=None, **k):
        super().__init__(master, cnf, **k)
        self._t = ''

    def _var(self):
        return self.o.get('textvariable')

    def get(self):
        v = self._var()
        return str(v._v) if v is not None else self._t

    def _grava(self, t):
        v = self._var()
        if v is not None:
            v.set(t)
        else:
            self._t = t

    def _i(self, i):
        t = self.get()
        return len(t) if i in ('end', 'insert') else max(0, min(len(t), int(i)))

    def insert(self, i, t):
        a, i = self.get(), self._i(i)
        self._grava(a[:i] + str(t) + a[i:])

    def delete(self, a, b=None):
        t, i = self.get(), self._i(a)
        self._grava(t[:i] + t[self._i(b) if b is not None else i + 1:])

    def _valor(self):
        return self.get()

    def select_range(self, *a):
        pass

    selection_range = icursor = select_range


class Spinbox(Entry):
    _tipo = 'Spinbox'

    def __init__(self, master=None, cnf=None, **k):
        super().__init__(master, cnf, **k)
        v = self.o.get('values')
        if self.get() == '':
            self._grava(str(v[0] if v else self.o.get('from', 0)))


class Text(Misc):
    _tipo = 'Text'

    def __init__(self, master=None, cnf=None, **k):
        super().__init__(master, cnf, **k)
        self._t = ''

    def _i(self, i):
        i = str(i)
        menos = 0
        for m in ('-1c', '-1chars', ' - 1 chars', '- 1c'):
            if i.endswith(m):
                i, menos = i[:-len(m)].strip(), 1
        if i in ('end', 'insert'):
            return max(0, len(self._t) + 1 - menos) if i == 'end' else len(self._t)
        l, c = i.split('.')
        L = (self._t + '\n').split('\n')
        l = max(1, int(l))
        p = sum(len(x) + 1 for x in L[:l - 1])
        return p + (len(L[l - 1]) if c == 'end' and l <= len(L) else int(c) if c != 'end' else 0) - menos

    def get(self, a, b=None):
        t = self._t + '\n'
        i = self._i(a)
        return t[i:self._i(b) if b is not None else i + 1]

    def insert(self, i, t, *tags):
        if self.o.get('state') == 'disabled':
            return
        p = min(self._i(i), len(self._t))
        self._t = self._t[:p] + str(t) + self._t[p:]

    def delete(self, a, b=None):
        if self.o.get('state') == 'disabled':
            return
        i = self._i(a)
        self._t = self._t[:i] + self._t[min(len(self._t), self._i(b)) if b is not None else i + 1:]

    def _valor(self):
        return self._t

    see = yview = tag_add = tag_config = tag_configure = lambda self, *a, **k: None


class Listbox(Misc):
    _tipo = 'Listbox'

    def __init__(self, master=None, cnf=None, **k):
        super().__init__(master, cnf, **k)
        self.itens, self.sel = [], []

    def _i(self, i):
        return len(self.itens) if i in ('end', 'END') else (self.sel[0] if i == 'active' and self.sel else 0 if i == 'active' else int(i))

    def insert(self, i, *t):
        i = self._i(i)
        self.itens[i:i] = [str(x) for x in t]

    def delete(self, a, b=None):
        a = self._i(a)
        a = min(a, max(0, len(self.itens) - 1)) if b is None else a
        f = a + 1 if b is None else self._i(b) + (0 if b == 'end' else 1)
        del self.itens[a:f]
        self.sel = []

    def get(self, a, b=None):
        if b is None:
            i = self._i(a)
            return self.itens[i] if i < len(self.itens) else ''
        return tuple(self.itens[self._i(a):self._i(b) + (0 if b == 'end' else 1)])

    def size(self):
        return len(self.itens)

    def curselection(self):
        return tuple(self.sel)

    def selection_set(self, a, b=None):
        self.sel = sorted({*self.sel, *range(self._i(a), (self._i(b) if b is not None else self._i(a)) + 1)})

    def selection_clear(self, a, b=None):
        self.sel = []

    select_set, select_clear = selection_set, selection_clear
    see = yview = activate = lambda self, *a, **k: None

    def _valor(self):
        return [list(self.itens), list(self.sel)]


class Scrollbar(Misc):
    _tipo = 'Scrollbar'

    def set(self, *a):
        pass


class Scale(Misc):
    _tipo = 'Scale'
    _padrao = {'from': 0, 'to': 100, 'orient': 'vertical', 'resolution': 1}

    def __init__(self, master=None, cnf=None, **k):
        super().__init__(master, cnf, **k)
        self._v = self.o['from']

    def get(self):
        v = self.o.get('variable')
        v = v.get() if v is not None else self._v
        return v if float(self.o['resolution']) % 1 else int(v)

    def set(self, v):
        v = max(min(float(v), max(self.o['to'], self.o['from'])), min(self.o['to'], self.o['from']))
        v = v if float(self.o['resolution']) % 1 else int(v)
        if self.o.get('variable') is not None:
            self.o['variable'].set(v)
        self._v = v

    def _valor(self):
        return self.get()


class Menu(Misc):
    _tipo = 'Menu'

    def __init__(self, master=None, cnf=None, **k):
        super().__init__(master, cnf, **k)
        self.itens = []

    def add_command(self, **k):
        self.itens.append(('comando', _limpa(k)))

    def add_cascade(self, **k):
        self.itens.append(('menu', _limpa(k)))

    def add_separator(self, **k):
        self.itens.append(('linha', {}))

    def add_checkbutton(self, **k):
        self.itens.append(('marca', {'onvalue': 1, 'offvalue': 0, **_limpa(k)}))

    def add_radiobutton(self, **k):
        self.itens.append(('radio', _limpa(k)))

    def entryconfig(self, i, **k):
        for t, o in self.itens:
            if o.get('label') == i or (isinstance(i, int) and self.itens[i][1] is o):
                o.update(_limpa(k))

    entryconfigure = entryconfig

    def _dados(self):
        r = []
        for i, (t, o) in enumerate(self.itens):
            d = {'t': t, 'r': o.get('label', ''), 'a': o.get('accelerator', ''), 'i': i, 'off': o.get('state') == 'disabled'}
            if t == 'menu' and o.get('menu') is not None:
                d['m'] = o['menu']._id
                d['L'] = o['menu']._dados()
            if t in ('marca', 'radio') and o.get('variable') is not None:
                d['on'] = str(o['variable'].get()) == str(o.get('onvalue', o.get('value')))
            r.append(d)
        return r

    def invoke(self, i):
        t, o = self.itens[i]
        if o.get('state') == 'disabled':
            return
        v = o.get('variable')
        if t == 'marca' and v is not None:
            v.set(o['offvalue'] if v.get() == o['onvalue'] else o['onvalue'])
        if t == 'radio' and v is not None:
            v.set(o.get('value'))
        if o.get('command'):
            o['command']()


class PhotoImage:
    def __init__(self, name=None, cnf=None, master=None, file=None, data=None, width=0, height=0, **k):
        self._w, self._h, self._p, self._id, self._v, self._foi = int(width), int(height), {}, _m.id(), 0, -1
        if file:
            t = open(file, encoding='latin-1').read().split()
            if not t or t[0] != 'P3':
                raise TclError(f'não foi possível ler a imagem "{file}"')
            self._w, self._h = int(t[1]), int(t[2])
            c = [int(x) for x in t[4:]]
            for i in range(self._w * self._h):
                self._p[i % self._w, i // self._w] = '#%02x%02x%02x' % tuple(c[i * 3:i * 3 + 3])

    def put(self, cor, to=(0, 0)):
        self._v += 1
        if isinstance(cor, str) and cor.startswith('{'):
            L = [x.strip().split() for x in cor.replace('{', '').split('}') if x.strip()]
        elif isinstance(cor, str):
            L = [[cor] * ((to[2] - to[0]) if len(to) > 2 else 1)] * ((to[3] - to[1]) if len(to) > 2 else 1)
        else:
            L = cor
        for j, l in enumerate(L):
            for i, c in enumerate(l):
                self._p[to[0] + i, to[1] + j] = c
                self._w, self._h = max(self._w, to[0] + i + 1), max(self._h, to[1] + j + 1)

    def width(self):
        return self._w

    def height(self):
        return self._h

    def zoom(self, x, y=None):
        y = y or x
        n = PhotoImage(width=self._w * x, height=self._h * y)
        for (a, b), c in self._p.items():
            for i in range(x):
                for j in range(y):
                    n._p[a * x + i, b * y + j] = c
        return n

    def subsample(self, x, y=None):
        y = y or x
        n = PhotoImage(width=-(-self._w // x), height=-(-self._h // y))
        n._p = {(a // x, b // y): c for (a, b), c in self._p.items() if a % x == 0 and b % y == 0}
        return n

    def get(self, x, y):
        c = self._p.get((x, y), '#000000').lstrip('#')
        return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) if len(c) == 6 else (0, 0, 0)

    def copy(self):
        n = PhotoImage(width=self._w, height=self._h)
        n._p = dict(self._p)
        return n

    def _dados(self):
        # As cores só viajam quando mudam, e em trechos: [x, y, tamanho, cor]
        d = {'id': self._id, 'w': self._w, 'h': self._h}
        if self._foi != self._v:
            self._foi = self._v
            r = []
            for (x, y), c in sorted(self._p.items(), key=lambda k: (k[0][1], k[0][0])):
                if r and r[-1][1] == y and r[-1][0] + r[-1][2] == x and r[-1][3] == c:
                    r[-1][2] += 1
                else:
                    r.append([x, y, 1, c])
            d['p'] = r
        return d


def _plano(a):
    r = []
    for x in a:
        r.extend(_plano(x)) if isinstance(x, (list, tuple)) else r.append(float(x))
    return r


class Canvas(Misc):
    _tipo = 'Canvas'
    _padrao = {'width': 378, 'height': 265}

    def __init__(self, master=None, cnf=None, **k):
        super().__init__(master, cnf, **k)
        self.it, self.k, self.bi = {}, 0, {}

    def _cria(self, t, c, k):
        self.k += 1
        k = _limpa(k)
        g = k.pop('tags', k.pop('tag', ()))
        self.it[self.k] = {'t': t, 'c': _plano(c), 'o': k, 'g': [g] if isinstance(g, str) else list(g)}
        return self.k

    def create_line(self, *c, **k):
        return self._cria('line', c, k)

    def create_rectangle(self, *c, **k):
        return self._cria('rectangle', c, k)

    def create_oval(self, *c, **k):
        return self._cria('oval', c, k)

    def create_polygon(self, *c, **k):
        return self._cria('polygon', c, k)

    def create_text(self, *c, **k):
        return self._cria('text', c, k)

    def create_arc(self, *c, **k):
        return self._cria('arc', c, k)

    def create_image(self, *c, **k):
        return self._cria('image', c, k)

    def _acha(self, q):
        if q == 'all':
            return list(self.it)
        if isinstance(q, int) or (isinstance(q, str) and q.isdigit()):
            return [int(q)] if int(q) in self.it else []
        return [i for i, v in self.it.items() if q in v['g']]

    def coords(self, q, *c):
        L = self._acha(q)
        if not c:
            return list(self.it[L[0]]['c']) if L else []
        for i in L:
            self.it[i]['c'] = _plano(c)

    def move(self, q, dx, dy):
        for i in self._acha(q):
            c = self.it[i]['c']
            self.it[i]['c'] = [v + (dy if j % 2 else dx) for j, v in enumerate(c)]

    def moveto(self, q, x, y):
        for i in self._acha(q):
            b = self.bbox(i)
            self.move(i, x - b[0], y - b[1])

    def scale(self, q, x0, y0, a, b):
        for i in self._acha(q):
            self.it[i]['c'] = [(y0 + (v - y0) * b) if j % 2 else (x0 + (v - x0) * a) for j, v in enumerate(self.it[i]['c'])]

    def delete(self, *Q):
        for q in Q:
            for i in self._acha(q):
                del self.it[i]

    def itemconfig(self, q, **k):
        for i in self._acha(q):
            self.it[i]['o'].update(_limpa(k))

    itemconfigure = itemconfig

    def itemcget(self, q, k):
        L = self._acha(q)
        return self.it[L[0]]['o'].get(_APELIDOS.get(k, k), '') if L else ''

    def type(self, q):
        L = self._acha(q)
        return self.it[L[0]]['t'] if L else None

    def gettags(self, q):
        L = self._acha(q)
        return tuple(self.it[L[0]]['g']) if L else ()

    def find_all(self):
        return tuple(self.it)

    def find_withtag(self, q):
        return tuple(self._acha(q))

    def _caixa(self, i):
        v = self.it[i]
        c = v['c']
        if v['t'] == 'text':
            f = v['o'].get('font')
            n = abs(int(f[1])) if isinstance(f, (tuple, list)) and len(f) > 1 else 10
            w, h = len(str(v['o'].get('text', ''))) * n * .4, n * .8
            return [c[0] - w, c[1] - h, c[0] + w, c[1] + h]
        if v['t'] == 'image':
            im = v['o'].get('image')
            w, h = (im._w, im._h) if im is not None else (0, 0)
            if v['o'].get('anchor') == 'nw':
                return [c[0], c[1], c[0] + w, c[1] + h]
            return [c[0] - w / 2, c[1] - h / 2, c[0] + w / 2, c[1] + h / 2]
        return [min(c[::2]), min(c[1::2]), max(c[::2]), max(c[1::2])]

    def bbox(self, *Q):
        L = [self._caixa(i) for q in Q for i in self._acha(q)]
        if not L:
            return None
        return (int(min(b[0] for b in L)), int(min(b[1] for b in L)), int(max(b[2] for b in L)), int(max(b[3] for b in L)))

    def find_overlapping(self, a, b, c, d):
        r = []
        for i in self.it:
            x = self._caixa(i)
            if x[0] <= c and x[2] >= a and x[1] <= d and x[3] >= b:
                r.append(i)
        return tuple(r)

    def find_closest(self, x, y, *a):
        L = sorted(self.it, key=lambda i: ((self._caixa(i)[0] + self._caixa(i)[2]) / 2 - x) ** 2 + ((self._caixa(i)[1] + self._caixa(i)[3]) / 2 - y) ** 2)
        return tuple(L[:1])

    def tag_raise(self, q, *a):
        for i in self._acha(q):
            self.it[i] = self.it.pop(i)

    def tag_lower(self, q, *a):
        L = self._acha(q)
        self.it = {**{i: self.it[i] for i in L}, **{i: v for i, v in self.it.items() if i not in L}}

    def tag_bind(self, q, seq, f, add=None):
        self.bi[q, _evento(seq)] = f

    def canvasx(self, x):
        return float(x)

    canvasy = canvasx

    def _valor(self):
        return [[v['t'], [round(x) for x in v['c']], str(v['o'].get('text', ''))] for v in self.it.values()]


def mainloop(n=0):
    raise FimLaco()


# ===== O que a tela do programa pede =====
_OP = ('background', 'foreground', 'font', 'width', 'height', 'state', 'show', 'justify', 'anchor', 'relief', 'borderwidth', 'padx', 'pady', 'from', 'to', 'orient', 'resolution', 'label', 'title', 'geometry', 'wraplength', 'highlightthickness', 'compound', 'minsize', 'values', 'propaga', 'mode', 'maximum', 'cursor')


def _simples(v):
    if isinstance(v, (str, int, float, bool)) or v is None:
        return v
    if isinstance(v, (tuple, list)):
        return [_simples(x) for x in v]
    return str(v)


def _desenha(w):
    d = {'id': w._id, 't': w._tipo, 'o': {k: _simples(w.o[k]) for k in _OP if w.o.get(k) is not None}, 'x': w._texto(), 'g': [w.geo[0], {k: _simples(v) for k, v in w.geo[1].items()}] if w.geo else None}
    v = w._valor() if w._tipo != 'Canvas' else None
    if v is not None:
        d['v'] = v
    if w.o.get('image') is not None and hasattr(w.o['image'], '_dados'):
        d['im'] = w.o['image']._dados()
    if w._tipo == 'Canvas':
        d['it'] = [{'t': i['t'], 'c': i['c'], 'o': {k: (x._dados() if hasattr(x, '_dados') else _simples(x)) for k, x in i['o'].items()}} for i in w.it.values() if i['o'].get('state') != 'hidden']
    if w.b:
        d['b'] = list(w.b)
    if w.colunas or w.linhas:
        d['cr'] = [{str(k): v for k, v in w.colunas.items()}, {str(k): v for k, v in w.linhas.items()}]
    if w._tipo in ('Tk', 'Toplevel') and w.o.get('menu') is not None:
        d['menu'] = w.o['menu']._dados()
        d['mid'] = w.o['menu']._id
    f = [_desenha(a) for a in w.filhos if a.vivo and a.geo and a._tipo not in ('Toplevel', 'Menu')]
    if f:
        d['f'] = f
    return d


def _quadro():
    if not _m.janelas and not _m.avisos:
        return None
    a, _m.avisos = _m.avisos, []
    b, _m.bipes = _m.bipes, 0
    return {'j': [_desenha(w) for w in _m.janelas if not w.o.get('escondida')], 'foco': _m.foco, 'avisos': a, 'bipes': b, 'espera': min((f[0] for f in _m.filas), default=0) - _m.agora if _m.filas else None}


def _retrato():
    """O que a pessoa vê, sem cores nem medidas: serve para comparar com a solução"""
    def r(w):
        o = [w._tipo, w._texto(), w._valor()]
        if w.o.get('state') == 'disabled':
            o.append('desligado')
        if w._tipo in ('Tk', 'Toplevel'):
            o.append(w.o['title'])
            if w.o.get('menu') is not None:
                o.append([(i['t'], i['r'], [j['r'] for j in i.get('L', [])]) for i in w.o['menu']._dados()])
        return o + [[r(a) for a in w.filhos if a.vivo and a.geo and a._tipo not in ('Toplevel', 'Menu')]]
    return [r(w) for w in _m.janelas]


def _tipos(*t):
    return [w for w in _m.w.values() if w.vivo and w._tipo in t]


def _tecla(w, ks, char='', solta=False):
    """A tecla chega a quem está com o foco e depois à janela"""
    ev = Event(keysym=ks.split('-')[-1], char=char or (ks if len(ks) == 1 else ' ' if ks == 'space' else ''))
    al = [w] if w is not None and w.vivo else []
    al += [j for j in _m.janelas if j not in al]
    if not solta and al and al[0]._tipo == 'Button' and ks in ('space',):
        al[0].invoke()
    for a in al:
        ev.widget = a
        nomes = ['KeyRelease-' + ks, 'KeyRelease'] if solta else [ks, '*tecla']
        for n in nomes:
            if n in a.b:
                if a._solta_evento(n, ev) == 'break':
                    return
                break


def _passa(ms):
    fim = _m.agora + ms
    n = 0
    while _m.filas:
        _m.filas.sort(key=lambda f: (f[0], f[1]))
        if _m.filas[0][0] > fim:
            break
        t, _, _, f, a = _m.filas.pop(0)
        _m.agora = max(_m.agora, t)
        f(*a)
        n += 1
        if n > 4000:
            raise TclError('o relógio do programa está rápido demais: aumente o tempo do after')
    _m.agora = fim


def _mouse(w, nome, x, y, num=1):
    ev = Event(x=int(x), y=int(y), x_root=int(x), y_root=int(y), num=num, widget=w)
    if w._tipo == 'Canvas' and nome.startswith('Button'):
        for i in reversed(list(w.it)):
            c = w._caixa(i)
            if c[0] <= x <= c[2] and c[1] <= y <= c[3]:
                for q in [i, *w.it[i]['g'], 'all']:
                    if (q, nome) in w.bi:
                        w.bi[q, nome](ev)
                        break
                break
    a = w
    while a is not None:
        for n in (nome, '*botao' if nome.startswith('Button-') else None):
            if n and n in a.b:
                if a._solta_evento(n, ev) == 'break':
                    return
                break
        a = a.master


def _age(e):
    """Um acontecimento vindo da tela: [tipo, ...]"""
    t = e[0]
    w = _m.w.get(e[1]) if len(e) > 1 and isinstance(e[1], int) else None
    if t == 'passa':
        return _passa(e[1])
    if t == 'tecla':
        return _tecla(_m.w.get(_m.foco), e[1], e[2] if len(e) > 2 else '')
    if t == 'solta':
        return _tecla(_m.w.get(_m.foco), e[1], '', True)
    if t == 'fecha':
        j = w or (_m.janelas[-1] if _m.janelas else None)
        if j:
            return j.prot['WM_DELETE_WINDOW']() if 'WM_DELETE_WINDOW' in j.prot else j.destroy()
        return
    if w is None or not w.vivo:
        return
    if t == 'foco':
        _m.foco = w._id
        w._solta_evento('FocusIn', Event(widget=w))
    elif t == 'clica':
        w.invoke()
        w._solta_evento('Button-1', Event(widget=w))
    elif t == 'digita':
        w._t = e[2] if w._tipo == 'Text' else w._t
        if w._tipo != 'Text':
            w._grava(e[2])
        if w._tipo == 'Spinbox' and w.o.get('command'):
            w.o['command']()
    elif t == 'escala':
        w.set(e[2])
        if w.o.get('command'):
            w.o['command'](str(w.get()))
    elif t == 'escolhe':
        w.sel = list(e[2])
        w._solta_evento('<ListboxSelect>', Event(widget=w))
    elif t == 'combo':
        w._grava(e[2])
        w._solta_evento('<ComboboxSelected>', Event(widget=w))
    elif t == 'menu':
        w.invoke(e[2])
    elif t == 'mouse':
        _mouse(w, e[2], e[3], e[4], e[5] if len(e) > 5 else 1)


def _roteiro(s):
    """Texto curto usado nas conferências: 'clica Somar', 'digita 1 cinco', 'tecla Right', 'passa 500'"""
    v, _, r = s.strip().partition(' ')
    if v == 'passa':
        return ['passa', int(r)]
    if v == 'tecla':
        return ['tecla', r]
    if v == 'solta':
        return ['solta', r]
    if v == 'fecha':
        return ['fecha']
    if v in ('clica', 'marca'):
        L = [w for w in _tipos('Button', 'Checkbutton', 'Radiobutton') if w._texto() == r]
        if L:
            return ['clica', L[0]._id]
        for m in _tipos('Menu'):
            for i, (t, o) in enumerate(m.itens):
                if o.get('label') == r and t != 'menu':
                    return ['menu', m._id, i]
        raise LookupError(f'não achei o botão "{r}"')
    a, _, r = r.partition(' ')
    G = {'digita': ('Entry', 'Text', 'Spinbox', 'Combobox'), 'escala': ('Scale',), 'escolhe': ('Listbox',), 'mouse': ('Canvas',), 'combo': ('Combobox',)}[v]
    L = _tipos(*G)
    if v == 'mouse':
        x, y, *n = [a, *r.split()]
        if not L:
            raise LookupError('falta o Canvas')
        return ['mouse', L[0]._id, n[0] if n else 'Button-1', float(x), float(y)]
    if len(L) < int(a):
        raise LookupError({'digita': 'falta uma caixa de texto', 'escala': 'falta o controle deslizante', 'escolhe': 'falta a lista', 'combo': 'falta a lista de opções'}[v])
    w = L[int(a) - 1]
    return [v, w._id, [int(r)] if v == 'escolhe' else float(r) if v == 'escala' else r]


def _aviso(tipo, titulo, msg, pergunta=None):
    d = {'tipo': tipo, 'titulo': str(titulo or ''), 'msg': str(msg or ''), 'pergunta': pergunta}
    if pergunta is None:
        _m.avisos.append(d)
        return 'ok'
    if _m.usadas >= len(_m.respostas):
        raise Falta(d)
    r = _m.respostas[_m.usadas]
    _m.usadas += 1
    return r


def _modulo(nome, **k):
    m = type(_sys)(nome)
    m.__dict__.update(k)
    _sys.modules[nome] = m
    return m


_sn = lambda t: lambda title=None, message=None, **k: _aviso(t, title, message, 'simnao') in (True, 'sim', 'ok')
messagebox = _modulo('tkinter.messagebox', showinfo=lambda title=None, message=None, **k: _aviso('info', title, message), showwarning=lambda title=None, message=None, **k: _aviso('alerta', title, message), showerror=lambda title=None, message=None, **k: _aviso('erro', title, message), askyesno=_sn('pergunta'), askokcancel=_sn('pergunta'), askretrycancel=_sn('pergunta'), askquestion=lambda title=None, message=None, **k: 'yes' if _sn('pergunta')(title, message) else 'no')


def _pede(conv):
    def f(title=None, prompt=None, initialvalue=None, **k):
        r = _aviso('texto', title, prompt, 'texto')
        return None if r in (None, '') else conv(r)
    return f


simpledialog = _modulo('tkinter.simpledialog', askstring=_pede(str), askinteger=_pede(int), askfloat=_pede(float))
filedialog = _modulo('tkinter.filedialog', askopenfilename=lambda **k: _aviso('arquivo', k.get('title') or 'Abrir', 'Nome do arquivo', 'texto') or '', asksaveasfilename=lambda **k: _aviso('arquivo', k.get('title') or 'Salvar como', 'Nome do arquivo', 'texto') or '')
colorchooser = _modulo('tkinter.colorchooser', askcolor=lambda *a, **k: (None, _aviso('texto', k.get('title') or 'Cor', 'Nome ou código da cor', 'texto') or None))


class Combobox(Entry):
    _tipo = 'Combobox'

    def current(self, i=None):
        v = [str(x) for x in self.o.get('values', ())]
        if i is None:
            return v.index(self.get()) if self.get() in v else -1
        self._grava(v[i])


class Progressbar(Misc):
    _tipo = 'Progressbar'
    _padrao = {'maximum': 100, 'value': 0}

    def _valor(self):
        v = self.o.get('variable')
        return v.get() if v is not None else self.o['value']

    def step(self, n=1):
        self.o['value'] += n

    start = stop = lambda self, *a: None


class Separator(Misc):
    _tipo = 'Separator'


class Style:
    def __init__(self, *a):
        pass

    configure = map = theme_use = theme_names = lambda self, *a, **k: ()


class Font:
    def __init__(self, root=None, family='Arial', size=10, weight='normal', slant='roman', **k):
        self.f = (family, size, *(x for x in (weight, slant) if x not in ('normal', 'roman')))

    def __iter__(self):
        return iter(self.f)

    def __getitem__(self, i):
        return self.f[i]

    def __len__(self):
        return len(self.f)


ttk = _modulo('tkinter.ttk', **{c.__name__: c for c in (Frame, LabelFrame, Label, Button, Checkbutton, Radiobutton, Entry, Spinbox, Scale, Scrollbar, Combobox, Progressbar, Separator, Style)}, Labelframe=LabelFrame)
font = _modulo('tkinter.font', Font=Font, NORMAL='normal', BOLD='bold', ITALIC='italic')
_modulo('tkinter.constants', **{k: v for k, v in globals().items() if k.isupper() and isinstance(v, (str, bool))})
del Combobox, Progressbar, Separator, Style, Font
__all__ = [k for k in globals() if not k.startswith('_') and k not in ('messagebox', 'simpledialog', 'filedialog', 'colorchooser', 'ttk', 'font', 'FimLaco', 'Falta')]
