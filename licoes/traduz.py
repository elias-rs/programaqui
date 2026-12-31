"""Escreve o mesmo programa em Java, Kotlin, C#, Swift, Rust e JavaScript.

A entrada é um Python com tipos anotados e poucas ferramentas: o bastante para as lições comuns.
O que não é conhecido dá erro na hora. Quem garante que as seis versões estão certas é o linguas.py,
que compila e executa cada uma. traduz(codigo, linguagem) devolve (declarações, corpo).
"""
import ast
import re

L = ast.List
SIMPLES = {'int', 'float', 'bool', 'char'}
MUDA_LISTA = {'append', 'pop', 'insert', 'sort', 'reverse', 'clear', 'remove', 'add', 'discard'}


class Erro(Exception):
    pass


def tipo_de(a):
    if a is None or (isinstance(a, ast.Constant) and a.value is None):
        return 'None'
    if isinstance(a, ast.Name):
        return a.id
    if isinstance(a, ast.Constant):
        return a.value
    if isinstance(a, ast.Subscript):
        i = a.slice.elts if isinstance(a.slice, ast.Tuple) else [a.slice]
        return (a.value.id, *[tipo_de(x) for x in i])
    raise Erro('tipo ' + ast.dump(a))


def camelo(n):
    p = n.split('_')
    return p[0] + ''.join(x.capitalize() for x in p[1:])


def pascal(n):
    c = camelo(n)
    return c[0].upper() + c[1:]


RESERVADAS = {'java': {'char', 'byte', 'long', 'final', 'default', 'package', 'case'}, 'kt': {'val', 'var', 'object', 'in', 'is'}, 'cs': {'base', 'object', 'fixed', 'string', 'params', 'ref', 'out'}, 'swift': {'case', 'default', 'repeat', 'self'}, 'rs': {'type', 'move', 'final', 'mod', 'use', 'ref', 'box', 'match', 'loop'}, 'js': {'var', 'let', 'const', 'default', 'case'}}
TIPOS = {
    'java': dict(int='int', float='double', str='String', bool='boolean', char='char', None_='void'),
    'kt': dict(int='Int', float='Double', str='String', bool='Boolean', char='Char'),
    'cs': dict(int='int', float='double', str='string', bool='bool', char='char', None_='void'),
    'swift': dict(int='Int', float='Double', str='String', bool='Bool', char='Character'),
    'rs': dict(int='i32', float='f64', str='String', bool='bool', char='char'),
    'js': {},
}
CAIXA = dict(int='Integer', float='Double', bool='Boolean', char='Character')
PREC = {ast.Or: 1, ast.And: 2, ast.Not: 3, ast.Compare: 4, ast.Add: 6, ast.Sub: 6, ast.Mult: 7, ast.Div: 7, ast.FloorDiv: 7, ast.Mod: 7}


class Tradutor:
    def __init__(s, l, dono=False):
        s.l = l
        s.dono = dono  # Rust: textos dentro de listas são String, e não &str
        s.funcs, s.classes = {}, {}
        s.env = [{}]
        s.muta = set()
        s.classe = None
        s.troca = set()
        s.teclado = False
        s.ordena = False

    # ---------- nomes e tipos
    def nome(s, n):
        n = n if s.l == 'rs' else camelo(n)
        return n + '_' if n in RESERVADAS[s.l] else n

    def func(s, n):
        return pascal(n) if s.l == 'cs' else s.nome(n)

    def campo(s, n):
        return pascal(n) if s.l == 'cs' else s.nome(n)

    def tipo(s, t, caixa=False, muda=True):
        l = s.l
        if l == 'js':
            return ''
        if isinstance(t, tuple):
            k, *a = t
            if k == 'list':
                i = s.tipo(a[0], True, muda)
                return {'java': f'List<{i}>', 'kt': f'{"Mutable" if muda else ""}List<{i}>', 'cs': f'List<{i}>', 'swift': f'[{i}]', 'rs': f'Vec<{s.dentro(a[0])}>'}[l]
            if k == 'dict':
                i, j = (s.tipo(x, True) for x in a)
                m = 'BTreeMap' if s.ordena else 'HashMap'
                return {'java': f'Map<{i}, {j}>', 'kt': f'{"Mutable" if muda else ""}Map<{i}, {j}>', 'cs': f'Dictionary<{i}, {j}>', 'swift': f'[{i}: {j}]', 'rs': f'{m}<{", ".join(map(s.dentro, a))}>'}[l]
            if k == 'set':
                i = s.tipo(a[0], True)
                return {'java': f'Set<{i}>', 'kt': f'{"Mutable" if muda else ""}Set<{i}>', 'cs': f'HashSet<{i}>', 'swift': f'Set<{i}>', 'rs': f'{"BTreeSet" if s.ordena else "HashSet"}<{s.dentro(a[0])}>'}[l]
        if l == 'java' and caixa and t in CAIXA:
            return CAIXA[t]
        if t == 'None':
            return TIPOS[l].get('None_', '')
        return TIPOS[l].get(t, t)

    def dentro(s, t):
        return '&str' if t == 'str' and not s.dono else s.tipo(t)

    def acha(s, n):
        for e in reversed(s.env):
            if n in e:
                return e[n]
        return None

    def tp(s, e):
        """O tipo de uma expressão."""
        if isinstance(e, ast.Constant):
            v = e.value
            return 'bool' if isinstance(v, bool) else 'int' if isinstance(v, int) else 'float' if isinstance(v, float) else 'str'
        if isinstance(e, ast.JoinedStr):
            return 'str'
        if isinstance(e, ast.Name):
            v = s.acha(e.id)
            if not v:
                raise Erro('variável sem valor: ' + e.id)
            return v[0]
        if isinstance(e, ast.Attribute):
            t = s.tp(e.value) if not (isinstance(e.value, ast.Name) and e.value.id == 'self') else s.classe
            return s.classes[t]['campos'][e.attr]
        if isinstance(e, (ast.Compare, ast.BoolOp)):
            return 'bool'
        if isinstance(e, ast.UnaryOp):
            return 'bool' if isinstance(e.op, ast.Not) else s.tp(e.operand)
        if isinstance(e, ast.IfExp):
            return s.tp(e.body)
        if isinstance(e, ast.BinOp):
            a, b = s.tp(e.left), s.tp(e.right)
            if isinstance(e.op, ast.Mult) and isinstance(e.left, L):
                return a
            if 'str' in (a, b) or (a == b == 'char'):
                return 'str'
            if a != b:
                raise Erro(f'mistura {a} e {b}: {ast.unparse(e)}')
            if isinstance(e.op, ast.Div) and a == 'int':
                raise Erro('divisão entre inteiros: use // ou float()')
            return a
        if isinstance(e, L):
            if not e.elts:
                raise Erro('lista vazia precisa de anotação')
            return ('list', s.tp(next((x for x in e.elts if not (isinstance(x, L) and not x.elts)), e.elts[0])))
        if isinstance(e, ast.Dict):
            return ('dict', s.tp(e.keys[0]), s.tp(e.values[0]))
        if isinstance(e, ast.Subscript):
            t = s.tp(e.value)
            if isinstance(e.slice, ast.Slice):
                return t
            return 'char' if t == 'str' else t[-1]
        if isinstance(e, ast.ListComp):
            s.env.append(s.liga_for(e.generators[0]))
            t = s.tp(e.elt)
            s.env.pop()
            return ('list', t)
        if isinstance(e, ast.Call):
            f = e.func
            if isinstance(f, ast.Name):
                n = f.id
                if n in s.funcs:
                    return s.funcs[n]['volta']
                if n in s.classes:
                    return n
                if n in ('len',):
                    return 'int'
                if n in ('int', 'float', 'str'):
                    return n
                if n == 'input':
                    return 'str'
                if n in ('abs',):
                    return s.tp(e.args[0])
                if n in ('min', 'max', 'sum'):
                    t = s.tp(e.args[0])
                    return t[1] if isinstance(t, tuple) else t
                if n == 'sorted':
                    t = s.tp(e.args[0])
                    return ('list', t[1])
                if n == 'junta':
                    return 'str'
            if isinstance(f, ast.Attribute):
                m = f.attr
                t = s.classe if isinstance(f.value, ast.Name) and f.value.id == 'self' else s.tp(f.value)
                if t in s.classes:
                    return s.classes[t]['met'][m]['volta']
                if m in ('upper', 'lower', 'strip', 'replace', 'join'):
                    return 'str'
                if m in ('startswith', 'endswith', 'isdigit', 'isalpha'):
                    return 'bool'
                if m == 'split':
                    return ('list', 'str')
                if m == 'pop':
                    return t[1]
                if m == 'get':
                    return t[2]
        raise Erro('não sei o tipo de ' + ast.unparse(e))

    # ---------- leitura inicial: assinaturas e o que cada função muda
    def raiz(s, e):
        while isinstance(e, (ast.Attribute, ast.Subscript)):
            e = e.value
        return e.id if isinstance(e, ast.Name) else None

    def mudados(s, corpo):
        """Nomes de listas e objetos alterados dentro do trecho."""
        m = set()
        for n in ast.walk(ast.Module(corpo, [])):
            A = n.targets if isinstance(n, (ast.Assign, ast.Delete)) else [n.target] if isinstance(n, ast.AugAssign) else []
            for a in A:
                for x in a.elts if isinstance(a, ast.Tuple) else [a]:
                    if isinstance(x, (ast.Attribute, ast.Subscript)):
                        m.add(s.raiz(x))
            if isinstance(n, ast.Call):
                f = n.func
                if isinstance(f, ast.Attribute):
                    if f.attr in MUDA_LISTA or any(f.attr in c['met'] and c['met'][f.attr].get('muda') for c in s.classes.values()):
                        m.add(s.raiz(f.value))
                    for c in s.classes.values():
                        q = c['met'].get(f.attr)
                        if q:
                            m |= {s.raiz(a) for a, (p, _) in zip(n.args, q['par']) if p in q['mpar']}
                elif isinstance(f, ast.Name) and f.id in s.funcs:
                    for a, (p, _) in zip(n.args, s.funcs[f.id]['par']):
                        if p in s.funcs[f.id]['muda']:
                            m.add(s.raiz(a))
            # Mudar o item de uma repetição muda a lista
        for n in ast.walk(ast.Module(corpo, [])):
            if isinstance(n, ast.For) and isinstance(n.target, ast.Name) and n.target.id in s.mudados(n.body):
                m.add(s.raiz(n.iter))
        return m

    def prepara(s, mod):
        for n in ast.walk(mod):
            if isinstance(n, (ast.For, ast.comprehension)) and isinstance(n.iter, ast.Call) and isinstance(n.iter.func, ast.Name) and n.iter.func.id == 'sorted':
                s.ordena = True
        for n in mod.body:
            if isinstance(n, ast.FunctionDef):
                s.funcs[n.name] = {'par': [(a.arg, tipo_de(a.annotation)) for a in n.args.args], 'volta': tipo_de(n.returns), 'muda': set(), 'no': n}
            if isinstance(n, ast.ClassDef):
                c = s.classes[n.name] = {'campos': {}, 'ini': {}, 'met': {}, 'no': n, 'muda': set()}
                for x in n.body:
                    if isinstance(x, ast.AnnAssign):
                        c['campos'][x.target.id] = tipo_de(x.annotation)
                        if x.value is not None:
                            c['ini'][x.target.id] = x.value
                    elif isinstance(x, ast.FunctionDef):
                        c['met'][x.name] = {'par': [(a.arg, tipo_de(a.annotation)) for a in x.args.args[1:]], 'volta': tipo_de(x.returns), 'no': x, 'muda': False, 'mpar': set()}
        for _ in range(4):
            for f in s.funcs.values():
                f['muda'] = s.mudados(f['no'].body) & {p for p, _ in f['par']}
            for c in s.classes.values():
                for m in c['met'].values():
                    q = s.mudados(m['no'].body)
                    m['muda'] = 'self' in q
                    m['mpar'] = q
        # Campos alterados em algum lugar: no Kotlin e no Swift, var ou val
        for n in ast.walk(mod):
            A = n.targets if isinstance(n, ast.Assign) else [n.target] if isinstance(n, ast.AugAssign) else []
            for a in A:
                for x in a.elts if isinstance(a, ast.Tuple) else [a]:
                    if isinstance(x, ast.Attribute):
                        for c in s.classes.values():
                            if x.attr in c['campos']:
                                c['muda'].add(x.attr)
            for z in n.targets if isinstance(n, (ast.Assign, ast.Delete)) else [n.target] if isinstance(n, ast.AugAssign) else []:
                if isinstance(z, ast.Subscript) and isinstance(z.value, ast.Attribute):
                    for c in s.classes.values():
                        if z.value.attr in c['campos']:
                            c['muda'].add('*' + z.value.attr)
            if isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute) and n.func.attr in MUDA_LISTA and isinstance(n.func.value, ast.Attribute):
                for c in s.classes.values():
                    if n.func.value.attr in c['campos']:
                        c['muda'].add('*' + n.func.value.attr)

    # ---------- expressões
    def par(s, e, p):
        """Expressão com parênteses se a precedência pedir."""
        t = s.ex(e)
        return f'({t})' if s.prec(e) < p else t

    def prec(s, e):
        if isinstance(e, ast.BoolOp):
            return PREC[type(e.op)]
        if isinstance(e, ast.UnaryOp):
            return 8
        if isinstance(e, ast.Compare):
            return 4 if not isinstance(e.ops[0], (ast.In, ast.NotIn)) or s.l == 'kt' else 9
        if isinstance(e, ast.BinOp):
            if s.l == 'js' and isinstance(e.op, ast.FloorDiv):
                return 9
            return PREC[type(e.op)] if not (s.l == 'rs' and s.tp(e) == 'str') else 9
        if isinstance(e, ast.IfExp):
            return 0
        if s.l == 'js' and isinstance(e, ast.Call) and isinstance(e.func, ast.Name) and e.func.id == 'float' and s.tp(e.args[0]) != 'str':
            return s.prec(e.args[0])
        if s.l == 'rs' and isinstance(e, ast.Call) and isinstance(e.func, ast.Name) and e.func.id in ('len', 'int', 'float'):
            return 7.5
        if s.l == 'java' and isinstance(e, ast.Call) and isinstance(e.func, ast.Name) and e.func.id in ('float', 'int') and s.tp(e.args[0]) != 'str':
            return 7.5
        if s.l == 'cs' and isinstance(e, ast.Call) and isinstance(e.func, ast.Name) and e.func.id in ('float', 'int') and s.tp(e.args[0]) != 'str':
            return 7.5
        if s.l == 'kt' and isinstance(e, ast.Call) and isinstance(e.func, ast.Attribute) and e.func.attr == 'get':
            return 3.5
        if s.l == 'swift' and isinstance(e, ast.Call) and isinstance(e.func, ast.Attribute) and e.func.attr == 'get':
            return 9
        if s.l == 'rs' and isinstance(e, ast.Subscript) and s.tp(e.value) == 'str':
            return 9
        if s.l == 'rs' and isinstance(e, ast.Call) and isinstance(e.func, ast.Name) and e.func.id in ('min', 'max') and len(e.args) == 1:
            return 8
        return 9

    def lit(s, v, aspa='"'):
        t = v.replace('\\', '\\\\').replace('"', '\\"').replace('\n', '\\n')
        if s.l == 'kt':
            t = t.replace('$', '\\$')
        return f'"{t}"'

    def carac(s, v):
        t = {"'": "\\'", '\\': '\\\\'}.get(v, v)
        return {'swift': f'"{v}"', 'js': f'"{v}"'}.get(s.l, f"'{t}'")

    def ex(s, e, quer=None):
        """O texto da expressão. No Rust, quer diz se precisa ser dono ('own') ou emprestado ('ref')."""
        t = s.ex0(e)
        if s.l == 'rs' and quer:
            return s.posse(e, t, quer)
        return t

    def especie(s, e):
        """Rust: 'lit' e 'ref' são emprestados; 'lugar' é uma variável dona; 'novo' acabou de nascer."""
        t = s.tp(e)
        if t in SIMPLES:
            return 'copia'
        if isinstance(e, ast.Constant):
            return 'lit'
        if isinstance(e, ast.Name):
            return s.acha(e.id)[1] or 'lugar'
        if isinstance(e, ast.IfExp):
            return 'lit' if s.especie(e.body) == s.especie(e.orelse) == 'lit' else 'novo'
        if isinstance(e, (ast.Attribute,)):
            return 'lugar'
        if isinstance(e, ast.Subscript) and not isinstance(e.slice, ast.Slice):
            return 'ref' if t == 'str' and not s.dono else 'lugar'
        if isinstance(e, ast.Call) and isinstance(e.func, ast.Attribute) and e.func.attr == 'strip':
            return 'ref'
        if isinstance(e, ast.Call) and isinstance(e.func, ast.Attribute) and e.func.attr == 'pop' and t == 'str' and not s.dono:
            return 'ref'
        return 'novo'

    def posse(s, e, t, quer):
        k = s.especie(e)
        if k == 'copia':
            return t
        tp = s.tp(e)
        if quer == 'own':
            if k in ('lit', 'ref') and tp == 'str':
                return f'{t}.to_string()' if s.prec(e) >= 8 else f'({t}).to_string()'
            if k == 'ref' and isinstance(tp, tuple) and tp[0] == 'list':
                return f'{t}.to_vec()'
            if k in ('lugar', 'ref'):
                return f'{t}.clone()'
            return t
        if quer == 'dentro':  # para guardar em uma lista
            if tp == 'str' and not s.dono:
                if k in ('lit', 'ref'):
                    return t
                raise Erro('texto novo em lista de &str')
            return s.posse(e, t, 'own')
        if quer == 'ref':
            return t if k in ('lit', 'ref') else f'&{t}'
        if quer == 'mut':
            return t if k == 'ref' else f'&mut {t}'
        return t

    def indice(s, i, base=None):
        """Uma posição de lista."""
        if isinstance(i, ast.UnaryOp) and isinstance(i.op, ast.USub):
            n = i.operand.value
            b, l = s.ex0(base), s.l
            tam = {'java': f'{b}.size()', 'swift': f'{b}.count', 'rs': f'{b}.len()', 'cs': '', 'kt': f'{b}.size', 'js': ''}[l]
            if s.tp(base) == 'str':
                tam = {'java': f'{b}.length()', 'kt': f'{b}.length'}.get(l, tam)
            return f'^{n}' if l == 'cs' else f'{b}.length - {n}' if l == 'js' else f'{tam} - {n}'
        t = s.ex(i)
        if s.l == 'rs' and not isinstance(i, ast.Constant):
            return f'{t} as usize' if s.prec(i) >= 8 else f'({t}) as usize'
        return t

    def formato(s, partes):
        """Texto com valores no meio."""
        l = s.l
        P = []
        for v in partes:
            if isinstance(v, ast.Constant):
                P.append(str(v.value))
            else:
                esp = v.format_spec.values[0].value if v.format_spec else None
                if esp is None and s.tp(v.value) in ('float', 'bool') or isinstance(s.tp(v.value), tuple):
                    raise Erro('valor sem formato: ' + ast.unparse(v))
                P.append((v.value, esp))
        esc = lambda t: s.lit(t)[1:-1]
        if l == 'java':
            if any(isinstance(p, tuple) and p[1] for p in P):
                f = ''.join(p.replace('%', '%%') if isinstance(p, str) else ('%' + p[1] if p[1] else {'int': '%d', 'char': '%c'}.get(s.tp(p[0]), '%s')) for p in P)
                return f'String.format({s.lit(f)}, {", ".join(s.ex(p[0]) for p in P if isinstance(p, tuple))})'
            o = []
            for p in P:
                o.append(s.lit(p) if isinstance(p, str) else s.par(p[0], 7))
            if not isinstance(P[0], str) and s.tp(P[0][0]) != 'str' and not (len(P) > 1 and isinstance(P[1], str)):
                o.insert(0, '""')
            elif not isinstance(P[0], str) and s.tp(P[0][0]) == 'char' and not isinstance(P[1], str):
                o.insert(0, '""')
            if len(o) == 1 and s.tp(P[0][0]) != 'str':
                o.insert(0, '""')
            return ' + '.join(o)
        if l == 'kt':
            o = ''
            for i, p in enumerate(P):
                if isinstance(p, str):
                    o += esc(p)
                elif p[1]:
                    o += f'${{"%{p[1]}".format({s.ex(p[0])})}}'
                else:
                    t = s.ex(p[0])
                    seg = P[i + 1][0] if i + 1 < len(P) and isinstance(P[i + 1], str) and P[i + 1] else ' '
                    o += f'${t}' if re.fullmatch(r'\w+', t) and not re.match(r'\w', seg) else f'${{{t}}}'
            return f'"{o}"'
        if l == 'cs':
            o = ''
            for p in P:
                if isinstance(p, str):
                    o += esc(p).replace('{', '{{').replace('}', '}}')
                else:
                    t = s.ex(p[0])
                    if isinstance(p[0], ast.IfExp) or '?' in t:
                        t = f'({t})'
                    o += '{' + t + (f':F{p[1][1]}' if p[1] else '') + '}'
            return f'$"{o}"'
        if l == 'swift':
            return '"' + ''.join(esc(p) if isinstance(p, str) else f'\\(String(format: "%{p[1]}", {s.ex(p[0])}))' if p[1] else f'\\({s.ex(p[0])})' for p in P) + '"'
        if l == 'js':
            return '`' + ''.join(p.replace('\\', '\\\\').replace('`', '\\`').replace('\n', '\\n') if isinstance(p, str) else f'${{{s.par(p[0], 9) if p[1] else s.ex(p[0])}{".toFixed(" + p[1][1] + ")" if p[1] else ""}}}' for p in P) + '`'
        f, a = '', []
        for p in P:
            if isinstance(p, str):
                f += esc(p).replace('{', '{{').replace('}', '}}')
            else:
                t = s.ex(p[0])
                sp = ':' + p[1][:-1] if p[1] else ''
                if re.fullmatch(r'[a-z_]\w*', t):
                    f += '{' + t + sp + '}'
                else:
                    f += '{' + sp + '}'
                    a.append(t)
        return f'"{f}"' + ''.join(', ' + x for x in a)

    def texto(s, partes):
        """O mesmo, como valor."""
        t = s.formato(partes)
        return f'format!({t})' if s.l == 'rs' else t

    def args(s, A, par, muda):
        o = []
        for a, (p, t) in zip(A, par):
            if s.l == 'rs' and isinstance(a, L):
                o.append('&[' + ', '.join(s.ex(x, 'dentro') for x in a.elts) + ']')
            elif s.l == 'rs':
                o.append(s.ex(a) if t in SIMPLES else s.ex(a, 'mut' if p in muda else 'ref'))
            else:
                o.append(s.ex(a))
                if s.l == 'swift' and p in muda and isinstance(t, tuple):
                    o[-1] = '&' + o[-1]
        return ', '.join(o)

    def ex0(s, e):
        l = s.l
        if isinstance(e, ast.Constant):
            v = e.value
            if isinstance(v, bool):
                return str(v).lower()
            if isinstance(v, str):
                return s.lit(v)
            return repr(v)
        if isinstance(e, ast.JoinedStr):
            return s.texto(e.values)
        if isinstance(e, ast.Name):
            return s.nome(e.id)
        if isinstance(e, ast.Attribute):
            if isinstance(e.value, ast.Name) and e.value.id == 'self':
                return {'java': '', 'kt': '', 'cs': '', 'swift': '', 'rs': 'self.', 'js': 'this.'}[l] + s.campo(e.attr)
            return f'{s.par(e.value, 9)}.{s.campo(e.attr)}'
        if isinstance(e, ast.UnaryOp):
            return ('!' if isinstance(e.op, ast.Not) else '-') + s.par(e.operand, 9)
        if isinstance(e, ast.BoolOp):
            o = ' && ' if isinstance(e.op, ast.And) else ' || '
            return o.join(s.par(v, PREC[type(e.op)] + 1) for v in e.values)
        if isinstance(e, ast.IfExp):
            c, a, b = s.ex(e.test), s.ex(e.body), s.ex(e.orelse)
            if l == 'kt':
                return f'if ({c}) {a} else {b}'
            if l == 'rs':
                if s.especie(e.body) == s.especie(e.orelse) == 'lit':
                    return f'if {c} {{ {a} }} else {{ {b} }}'
                return f'if {c} {{ {s.ex(e.body, "own")} }} else {{ {s.ex(e.orelse, "own")} }}'
            return f'{s.par(e.test, 1)} ? {a} : {b}'
        if isinstance(e, ast.Compare):
            return s.compara(e)
        if isinstance(e, ast.BinOp):
            return s.conta(e)
        if isinstance(e, L):
            return s.lista(e, False)
        if isinstance(e, ast.Dict):
            return s.dic(e)
        if isinstance(e, ast.Subscript):
            return s.item(e)
        if isinstance(e, ast.ListComp):
            return s.compreende(e)
        if isinstance(e, ast.Call):
            return s.chama(e)
        raise Erro('expressão ' + ast.unparse(e))

    def compara(s, e):
        l, a, op, b = s.l, e.left, e.ops[0], e.comparators[0]
        if len(e.ops) > 1:  # 1 <= x <= 9
            m = ast.BoolOp(ast.And(), [ast.Compare(a, [op], [b]), ast.Compare(b, e.ops[1:], e.comparators[1:])])
            return s.ex(m)
        if isinstance(op, (ast.In, ast.NotIn)):
            t = s.tp(b)
            x, y = s.ex(a), s.par(b, 9)
            nao = '!' if isinstance(op, ast.NotIn) else ''
            if l == 'kt':
                return f'{x} {"!in" if nao else "in"} {y}'
            if t == 'str':
                ch = s.tp(a) == 'char'
                r = {'java': f'{y}.indexOf({x}) >= 0' if ch else f'{y}.contains({x})', 'cs': f'{y}.Contains({x})', 'swift': f'{y}.contains({x})', 'js': f'{y}.includes({x})', 'rs': f'{y}.contains({x if ch or s.especie(a) in ("lit", "ref") else "&" + x})'}[l]
                if l == 'java' and ch:
                    return f'{y}.indexOf({x}) < 0' if nao else r
                return nao + r
            if t[0] == 'dict':
                r = {'java': f'{y}.containsKey({x})', 'cs': f'{y}.ContainsKey({x})', 'swift': f'{y}[{x}] {"==" if nao else "!="} nil', 'js': f'{y}.has({x})', 'rs': f'{y}.contains_key({s.chave(a)})'}[l]
                return r if l == 'swift' else nao + r
            if l == 'rs':
                return f'{nao}{y}.contains({s.chave(a, True)})'
            return nao + {'java': f'{y}.contains({x})', 'cs': f'{y}.Contains({x})', 'swift': f'{y}.contains({x})', 'js': f'{y}.{"has" if t[0] == "set" else "includes"}({x})'}[l]
        o = {ast.Eq: '==', ast.NotEq: '!=', ast.Lt: '<', ast.LtE: '<=', ast.Gt: '>', ast.GtE: '>='}[type(op)]
        ta, tb = s.tp(a), s.tp(b)
        x, y = s.par(a, 5), s.par(b, 5)
        if 'char' in (ta, tb):
            if isinstance(a, ast.Constant):
                x = s.carac(a.value)
            if isinstance(b, ast.Constant):
                y = s.carac(b.value)
        if l == 'java' and 'char' not in (ta, tb):
            caixa = lambda z: isinstance(z, ast.Subscript)
            if o in ('==', '!=') and (ta == 'str' or (caixa(a) and caixa(b))):
                return ('!' if o == '!=' else '') + f'{s.par(a, 9)}.equals({s.ex(b)})'
            if ta == 'str':
                return f'{s.par(a, 9)}.compareTo({s.ex(b)}) {o} 0'
        if l == 'cs' and ta == 'str' and o not in ('==', '!='):
            return f'string.Compare({x}, {y}) {o} 0'
        if l == 'js' and o in ('==', '!='):
            o += '='
        if l == 'rs' and ta == 'str' and 'char' not in (ta, tb):
            ka, kb = s.especie(a), s.especie(b)
            pa = ka in ('lit', 'ref')
            pb = kb in ('lit', 'ref')
            if o not in ('==', '!='):
                x, y = (x if pa else f'{x}.as_str()'), (y if pb else f'{y}.as_str()')
            elif isinstance(a, ast.Name) and s.acha(a.id)[1] == 'ref' and s.acha(a.id)[2] == 'String' and not pb:
                y = '&' + y
            elif isinstance(b, ast.Name) and s.acha(b.id)[1] == 'ref' and s.acha(b.id)[2] == 'String' and not pa:
                x = '&' + x
        if l == 'rs' and x.endswith(' as i32') and o[0] == '<':
            x = f'({x})'
        return f'{x} {o} {y}'

    def chave(s, a, em_lista=False):
        """Rust: a chave de um mapa, ou o item procurado, sempre emprestado."""
        t = s.tp(a)
        x = s.ex(a)
        if t in SIMPLES:
            return '&' + (x if s.prec(a) >= 9 else f'({x})')
        if not s.dono:
            return '&' + x
        k = s.especie(a)
        if em_lista:
            return '&' + s.ex(a, 'own') if k == 'lit' or (k == 'ref' and not (isinstance(a, ast.Name) and s.acha(a.id)[2] == 'String')) else x if k == 'ref' else '&' + x
        return x if k in ('lit', 'ref') else '&' + x

    def conta(s, e):
        l, op = s.l, type(e.op)
        if op is ast.Mult and isinstance(e.left, L):
            v, n = s.ex(e.left.elts[0]), s.ex(e.right)
            return {'java': f'new ArrayList<>(Collections.nCopies({n}, {v}))', 'kt': f'MutableList({n}) {{ {v} }}', 'cs': f'Enumerable.Repeat({v}, {n}).ToList()', 'swift': f'Array(repeating: {v}, count: {n})', 'rs': f'vec![{s.ex(e.left.elts[0], "dentro")}; {s.indice(e.right)}]', 'js': f'Array({n}).fill({v})'}[l]
        t = s.tp(e)
        if t == 'str':
            if op is ast.Mult:
                v, n = s.par(e.left, 9), s.ex(e.right)
                if l == 'cs':
                    return f'new string({s.carac(e.left.value)}, {n})'
                return {'java': f'{v}.repeat({n})', 'kt': f'{v}.repeat({n})', 'swift': f'String(repeating: {v}, count: {n})', 'rs': f'{v}.repeat({s.indice(e.right)})', 'js': f'{v}.repeat({n})'}[l]
            if l == 'rs':
                P = []

                def junta(x):
                    if isinstance(x, ast.BinOp) and isinstance(x.op, ast.Add) and s.tp(x) == 'str':
                        junta(x.left), junta(x.right)
                    elif isinstance(x, ast.JoinedStr):
                        P.extend(x.values)
                    elif isinstance(x, ast.Constant):
                        P.append(x)
                    else:
                        P.append(ast.FormattedValue(x, -1, None))
                junta(e)
                return s.texto(P)
            if l == 'swift':
                f = lambda x: f'String({s.ex(x)})' if s.tp(x) == 'char' else s.par(x, 6)
                return f'{f(e.left)} + {f(e.right)}'
            return f'{s.par(e.left, 6)} + {s.par(e.right, 7)}'
        p = PREC[op]
        a, b = s.par(e.left, p), s.par(e.right, p + 1)
        if op is ast.FloorDiv:
            return f'Math.floor({s.par(e.left, 7)} / {s.par(e.right, 8)})' if l == 'js' else f'{a} / {b}'
        return f'{a} {dict([(ast.Add, "+"), (ast.Sub, "-"), (ast.Mult, "*"), (ast.Div, "/"), (ast.Mod, "%")])[op]} {b}'

    def lista(s, e, muda, t=None):
        l = s.l
        t = t or (s.tp(e) if e.elts else None)
        if t[0] == 'set':
            return {'java': 'new HashSet<>()', 'kt': 'mutableSetOf()', 'cs': '[]', 'swift': '[]', 'rs': f'{"BTreeSet" if s.ordena else "HashSet"}::new()', 'js': 'new Set()'}[l]
        X = [s.lista(x, muda, t[1]) if isinstance(x, L) else s.ex(x, 'dentro') if l == 'rs' else s.ex(x) for x in e.elts]
        i = ', '.join(X)
        if l == 'java':
            return 'new ArrayList<>()' if not X else f'new ArrayList<>(List.of({i}))' if muda else f'List.of({i})'
        if l == 'kt':
            return f'{"mutableListOf" if muda else "listOf"}({i})'
        if l == 'rs':
            return f'vec![{i}]' if X else 'Vec::new()'
        return f'[{i}]'

    def dic(s, e, muda=True):
        l = s.l
        K = [(s.ex(k, 'dentro'), s.ex(v, 'dentro')) for k, v in zip(e.keys, e.values)]
        j = lambda f, z=', ': z.join(f.format(a, b) for a, b in K)
        if l == 'java':
            return ('new HashMap<>(Map.of(' + j('{}, {}') + '))' if muda else 'Map.of(' + j('{}, {}') + ')') if K else 'new HashMap<>()'
        if l == 'kt':
            return ('mutableMapOf(' if muda else 'mapOf(') + j('{} to {}') + ')'
        if l == 'cs':
            return 'new() { ' + j('[{}] = {}') + ' }' if K else '[]'
        if l == 'swift':
            return '[' + j('{}: {}') + ']' if K else '[:]'
        if l == 'js':
            return 'new Map([' + j('[{}, {}]') + '])' if K else 'new Map()'
        m = 'BTreeMap' if s.ordena else 'HashMap'
        return f'{m}::from([' + j('({}, {})') + '])' if K else f'{m}::new()'

    def item(s, e):
        l, t, b = s.l, s.tp(e.value), s.par(e.value, 9)
        if isinstance(e.slice, ast.Slice):
            a, z, p = e.slice.lower, e.slice.upper, e.slice.step
            if p is not None:
                return {'java': f'new StringBuilder({b}).reverse().toString()', 'kt': f'{b}.reversed()', 'cs': f'new string({b}.Reverse().ToArray())', 'swift': f'String({b}.reversed())', 'rs': f'{b}.chars().rev().collect::<String>()', 'js': f'[...{b}].reverse().join("")'}[l]
            x = s.ex(a) if a else '0'
            y = s.ex(z) if z else None
            if t == 'str':
                if l == 'rs':
                    m = f'{b}.chars()' + (f'.skip({s.indice(a)})' if a else '') + (f'.take({s.indice(ast.BinOp(z, ast.Sub(), a) if a and not (isinstance(a, ast.Constant) and isinstance(z, ast.Constant)) else ast.Constant(z.value - (a.value if a else 0)) if isinstance(z, ast.Constant) else z)})' if z else '')
                    return m + '.collect::<String>()'
                if l == 'swift':
                    return f'String({b}.prefix({y}))' if not a else f'String({b}.dropFirst({x}))' if not z else f'String(Array({b})[{x}..<{y}])'
                return {'java': f'{b}.substring({x}{", " + y if y else ""})', 'kt': f'{b}.substring({x}{", " + y if y else ""})', 'cs': f'{b}[{x if a else ""}..{y or ""}]', 'js': f'{b}.slice({x}{", " + y if y else ""})'}[l]
            fim = {'java': f'{b}.size()', 'kt': f'{b}.size'}.get(l)
            if l == 'rs':
                return f'{b}[{s.indice(a) if a else ""}..{s.indice(z) if z else ""}].to_vec()'
            return {'java': f'new ArrayList<>({b}.subList({x}, {y or fim}))', 'kt': f'{b}.subList({x}, {y or fim}).toMutableList()', 'cs': f'{b}[{x if a else ""}..{y or ""}]', 'swift': f'Array({b}[{x if a else ""}..<{y}])' if y else f'Array({b}[{x}...])', 'js': f'{b}.slice({x}{", " + y if y else ""})'}[l]
        if isinstance(t, tuple) and t[0] == 'dict':
            k = s.ex(e.slice)
            return {'java': f'{b}.get({k})', 'kt': f'{b}[{k}]!!' if True else '', 'cs': f'{b}[{k}]', 'swift': f'{b}[{k}]!', 'rs': f'{b}[{s.chave(e.slice)}]', 'js': f'{b}.get({k})'}[l]
        i = s.indice(e.slice, e.value)
        if t == 'str':
            return {'java': f'{b}.charAt({i})', 'swift': f'Array({b})[{i}]', 'rs': f'{b}.chars().nth({i}).unwrap()'}.get(l, f'{b}[{i}]')
        return f'{b}.get({i})' if l == 'java' else f'{b}[{i}]'

    def liga_for(s, g):
        it = g.iter
        if isinstance(it, ast.Call) and isinstance(it.func, ast.Name) and it.func.id == 'range':
            return {g.target.id: ('int', None, None)}
        t = s.tp(it)
        return {g.target.id: ('char' if t == 'str' else t[1], None if (t if t == 'str' else t[1]) in SIMPLES else 'ref', 'String' if s.dono else None)}

    def compreende(s, e):
        g, l = e.generators[0], s.l
        it = g.iter
        faixa = isinstance(it, ast.Call) and isinstance(it.func, ast.Name) and it.func.id == 'range'
        novo = s.liga_for(g)
        fonte = None if faixa else s.par(it, 9)
        t = None if faixa else s.tp(it)[1]
        s.env.append(novo)
        x, so = s.nome(g.target.id), isinstance(e.elt, ast.Name) and e.elt.id == g.target.id
        c = s.ex(g.ifs[0]) if g.ifs else None
        m = s.ex(e.elt)
        te = s.tp(e.elt)
        s.env.pop()
        if faixa:
            raise Erro('compreensão com range')
        if l == 'java':
            r = f'{fonte}.stream()' + (f'.filter({x} -> {c})' if c else '') + ('' if so else f'.map({x} -> {m})')
            return r + '.toList()'
        if l == 'kt':
            return fonte + (f'.filter {{ {x} -> {c} }}' if c else '') + ('' if so else f'.map {{ {x} -> {m} }}')
        if l == 'cs':
            return fonte + (f'.Where({x} => {c})' if c else '') + ('' if so else f'.Select({x} => {m})') + '.ToList()'
        if l == 'swift':
            return fonte + (f'.filter {{ {x} in {c} }}' if c else '') + ('' if so else f'.map {{ {x} in {m} }}')
        if l == 'js':
            return fonte + (f'.filter(({x}) => {c})' if c else '') + ('' if so else f'.map(({x}) => {m})')
        cp = t in SIMPLES or (t == 'str' and not s.dono)
        s.env.append(novo)
        m = s.ex(e.elt, 'dentro')
        s.env.pop()
        r = f'{fonte}.iter()' + ('.copied()' if cp else '')
        r += (f'.filter(|{"&" if cp else ""}{x}| {c})' if c else '')
        r += ('' if cp else '.cloned()') if so else f'.map(|{x}| {m})'
        return r + '.collect::<Vec<_>>()'

    def chama(s, e):
        l, f, A = s.l, e.func, e.args
        if isinstance(f, ast.Name):
            n = f.id
            if n in s.funcs:
                return f'{s.func(n)}({s.args(A, s.funcs[n]["par"], s.funcs[n]["muda"])})'
            if n in s.classes:
                c = s.classes[n]
                P = [(k, t) for k, t in c['campos'].items() if k not in c['ini']]
                if l == 'swift':
                    return f'{n}(' + ', '.join(f'{s.nome(k)}: {s.ex(a)}' for a, (k, _) in zip(A, P)) + ')'
                if l == 'rs':
                    return f'{n}::novo(' + ', '.join(s.ex(a, 'ref' if t == 'str' else 'own') for a, (_, t) in zip(A, P)) + ')'
                return ('' if l == 'kt' else 'new ') + f'{n}({", ".join(s.lista(a, True) if isinstance(a, L) and a.elts else s.valor(a, t) for a, (_, t) in zip(A, P))})'
            a = A[0]
            t = s.tp(a)
            x = s.par(a, 9)
            if n == 'len':
                if t == 'str':
                    return {'java': f'{x}.length()', 'kt': f'{x}.length', 'cs': f'{x}.Length', 'swift': f'{x}.count', 'rs': f'{x}.chars().count() as i32', 'js': f'{x}.length'}[l]
                return {'java': f'{x}.size()', 'kt': f'{x}.size', 'cs': f'{x}.Count', 'swift': f'{x}.count', 'rs': f'{x}.len() as i32', 'js': f'{x}.{"length" if t[0] == "list" else "size"}'}[l]
            if n == 'int':
                if t == 'str':
                    return {'java': f'Integer.parseInt({s.ex(a)})', 'kt': f'{x}.toInt()', 'cs': f'int.Parse({s.ex(a)})', 'swift': f'Int({s.ex(a)})!', 'rs': f'{x}.parse::<i32>().unwrap()', 'js': f'Number({s.ex(a)})'}[l]
                if t == 'char':
                    return {'java': f'{x} - \'0\'', 'kt': f'{x}.digitToInt()', 'cs': f'{x} - \'0\'', 'swift': f'{x}.wholeNumberValue!', 'rs': f'{x}.to_digit(10).unwrap() as i32', 'js': f'Number({x})'}[l]
                return {'java': f'(int) {x}', 'kt': f'{x}.toInt()', 'cs': f'(int){x}', 'swift': f'Int({s.ex(a)})', 'rs': f'{x} as i32', 'js': f'Math.trunc({s.ex(a)})'}[l]
            if n == 'float':
                if t == 'str':
                    return {'java': f'Double.parseDouble({s.ex(a)})', 'kt': f'{x}.toDouble()', 'cs': f'double.Parse({s.ex(a)})', 'swift': f'Double({s.ex(a)})!', 'rs': f'{x}.parse::<f64>().unwrap()', 'js': f'Number({s.ex(a)})'}[l]
                return {'java': f'(double) {x}', 'kt': f'{x}.toDouble()', 'cs': f'(double){x}', 'swift': f'Double({s.ex(a)})', 'rs': f'{x} as f64', 'js': s.ex(a)}[l]
            if n == 'str':
                return {'java': f'String.valueOf({s.ex(a)})', 'kt': f'{x}.toString()', 'cs': f'{x}.ToString()', 'swift': f'String({s.ex(a)})', 'rs': f'{x}.to_string()', 'js': f'String({s.ex(a)})'}[l]
            if n == 'abs':
                return {'java': f'Math.abs({s.ex(a)})', 'kt': f'kotlin.math.abs({s.ex(a)})', 'cs': f'Math.Abs({s.ex(a)})', 'swift': f'abs({s.ex(a)})', 'rs': f'{"f64" if s.tp(a) == "float" else "i32"}::abs({s.ex(a)})', 'js': f'Math.abs({s.ex(a)})'}[l]
            if n in ('min', 'max'):
                N = n.capitalize()
                if len(A) == 2:
                    p = f'({s.ex(a)}, {s.ex(A[1])})'
                    return {'java': 'Math.' + n + p, 'kt': n + 'Of' + p, 'cs': 'Math.' + N + p, 'swift': n + p, 'rs': f'{x}.{n}({s.ex(A[1])})', 'js': 'Math.' + n + p}[l]
                if l == 'rs' and t[1] == 'float':
                    raise Erro('max de float')
                return {'java': f'Collections.{n}({s.ex(a)})', 'kt': f'{x}.{n}()', 'cs': f'{x}.{N}()', 'swift': f'{x}.{n}()!', 'rs': f'*{x}.iter().{n}().unwrap()', 'js': f'Math.{n}(...{x})'}[l]
            if n == 'sum':
                if l == 'java':
                    return f'{x}.stream().mapToInt(v -> v).sum()' if t[1] == 'int' else f'{x}.stream().mapToDouble(v -> v).sum()'
                return {'kt': f'{x}.sum()', 'cs': f'{x}.Sum()', 'swift': f'{x}.reduce(0, +)', 'rs': f'{x}.iter().sum::<{TIPOS["rs"][t[1]]}>()', 'js': f'{x}.reduce((a, b) => a + b, 0)'}[l]
            if n == 'junta':  # junta(lista de números, separador)
                z = s.ex(A[1])
                return {'java': f'{x}.stream().map(String::valueOf).collect(Collectors.joining({z}))', 'kt': f'{x}.joinToString({z})', 'cs': f'string.Join({z}, {x})', 'swift': f'{x}.map {{ String($0) }}.joined(separator: {z})', 'rs': f'{x}.iter().map(|n| n.to_string()).collect::<Vec<_>>().join({z})', 'js': f'{x}.join({z})'}[l]
            raise Erro('função ' + n)
        m, a = f.attr, f.value
        if isinstance(a, ast.Name) and a.id == 'self':
            q = s.classes[s.classe]['met'][m]
            return {'rs': 'self.', 'js': 'this.'}.get(l, '') + f'{s.func(m)}({s.args(A, q["par"], q["mpar"])})'
        t, x = s.tp(a), s.par(a, 9)
        if t in s.classes:
            q = s.classes[t]['met'][m]
            return f'{x}.{s.func(m)}({s.args(A, q["par"], q["mpar"])})'
        y = [s.ex(z) for z in A]
        if m in ('upper', 'lower'):
            U = m == 'upper'
            return x + {'java': '.toUpperCase()' if U else '.toLowerCase()', 'kt': '.uppercase()' if U else '.lowercase()', 'cs': '.ToUpper()' if U else '.ToLower()', 'swift': '.uppercased()' if U else '.lowercased()', 'rs': '.to_uppercase()' if U else '.to_lowercase()', 'js': '.toUpperCase()' if U else '.toLowerCase()'}[l]
        if m == 'strip':
            return x + {'java': '.trim()', 'kt': '.trim()', 'cs': '.Trim()', 'swift': '.trimmingCharacters(in: .whitespaces)', 'rs': '.trim()', 'js': '.trim()'}[l]
        if m == 'replace':
            return x + {'java': f'.replace({y[0]}, {y[1]})', 'kt': f'.replace({y[0]}, {y[1]})', 'cs': f'.Replace({y[0]}, {y[1]})', 'swift': f'.replacingOccurrences(of: {y[0]}, with: {y[1]})', 'rs': f'.replace({s.ex(A[0], "ref")}, {s.ex(A[1], "ref")})', 'js': f'.replaceAll({y[0]}, {y[1]})'}[l]
        if m in ('startswith', 'endswith'):
            S = m == 'startswith'
            return x + {'java': '.startsWith' if S else '.endsWith', 'kt': '.startsWith' if S else '.endsWith', 'cs': '.StartsWith' if S else '.EndsWith', 'swift': '.hasPrefix' if S else '.hasSuffix', 'rs': '.starts_with' if S else '.ends_with', 'js': '.startsWith' if S else '.endsWith'}[l] + f'({s.ex(A[0], "ref")})'
        if m in ('isdigit', 'isalpha') and t == 'char':
            D = m == 'isdigit'
            return {'java': f'Character.is{"Digit" if D else "Letter"}({x})', 'kt': f'{x}.is{"Digit" if D else "Letter"}()', 'cs': f'char.Is{"Digit" if D else "Letter"}({x})', 'swift': f'{x}.is{"Number" if D else "Letter"}', 'rs': f'{x}.is_{"ascii_digit" if D else "alphabetic"}()', 'js': f'/{"[0-9]" if D else chr(92) + "p{L}"}/{"" if D else "u"}.test({x})'}[l]
        if m == 'split':
            z = y[0] if y else s.lit(' ')
            return {'java': f'new ArrayList<>(List.of({x}.split({z})))', 'kt': f'{x}.split({z})', 'cs': f'{x}.Split({z}).ToList()', 'swift': f'{x}.components(separatedBy: {z})', 'rs': f'{x}.split({z})' + ('.map(String::from)' if s.dono else '') + '.collect::<Vec<_>>()', 'js': f'{x}.split({z})'}[l]
        if m == 'join':
            b = s.par(A[0], 9)
            return {'java': f'String.join({x}, {y[0]})', 'kt': f'{b}.joinToString({x})', 'cs': f'string.Join({x}, {y[0]})', 'swift': f'{b}.joined(separator: {x})', 'rs': f'{b}.join({x})', 'js': f'{b}.join({x})'}[l]
        if m == 'get':
            if l == 'rs':
                if t[2] in SIMPLES:
                    return f'*{x}.get({s.chave(A[0])}).unwrap_or(&{y[1]})'
                return f'{x}.get({s.chave(A[0])}).cloned().unwrap_or({s.ex(A[1], "dentro")})'
            return {'java': f'{x}.getOrDefault({y[0]}, {y[1]})', 'kt': f'{x}[{y[0]}] ?: {y[1]}', 'cs': f'{x}.GetValueOrDefault({y[0]}, {y[1]})', 'swift': f'{x}[{y[0]}, default: {y[1]}]', 'js': f'({x}.get({y[0]}) ?? {y[1]})'}[l]
        if m == 'pop':
            if A:
                return {'java': f'{x}.remove(0)', 'kt': f'{x}.removeAt(0)', 'cs': None, 'swift': f'{x}.removeFirst()', 'rs': f'{x}.remove(0)', 'js': f'{x}.shift()'}[l]
            return {'java': f'{x}.remove({x}.size() - 1)', 'kt': f'{x}.removeAt({x}.size - 1)', 'cs': None, 'swift': f'{x}.removeLast()', 'rs': f'{x}.pop().unwrap()', 'js': f'{x}.pop()'}[l]
        raise Erro('método ' + m)

    # ---------- ordens
    def linha(s, t):
        return t + (';' if s.l in ('java', 'cs', 'rs', 'js') else '')

    def bloco(s, abre, corpo, novo=None, fim=''):
        s.env.append(dict(novo or {}))
        C = [x for n in corpo for x in s.ordem(n)]
        s.env.pop()
        R = ' ' * (2 if s.l == 'js' else 4)
        return [abre + ' {', *[R + x if x else x for x in C], '}' + fim]

    def chaves(s, B):
        """No C#, a chave que abre fica na linha de baixo."""
        if s.l != 'cs':
            return B
        o = []
        for x in B:
            if x.endswith(' {') and not x.strip().startswith(('$', '"')) and '=' not in x.split('(')[0]:
                r = x[: len(x) - len(x.lstrip())]
                y = x[:-2]
                if y.strip().startswith('} else'):
                    o += [r + '}', r + y.strip()[2:], r + '{']
                else:
                    o += [y, r + '{']
            else:
                o.append(x)
        return o

    def declara(s, n, t, valor, no):
        """A primeira vez de uma variável."""
        l, x = s.l, s.nome(n)
        muda = n in s.troca
        lm = n in s.muta
        s.env[-1][n] = (t, None, None)
        if l == 'java':
            return [f'{s.tipo(t)} {x} = {valor};']
        if l == 'cs':
            return [f'{s.tipo(t)} {x} = {valor};']
        vazio = isinstance(no, (L, ast.Dict)) and not (no.elts if isinstance(no, L) else no.keys) or (isinstance(no, ast.Call) and isinstance(no.func, ast.Name) and no.func.id == 'set')
        if l == 'kt':
            if vazio:
                valor = valor.replace('()', f'<{", ".join(s.tipo(a, True) for a in t[1:])}>()')
            return [f'{"var" if muda else "val"} {x} = {valor}']
        if l == 'swift':
            v = 'var' if muda or (lm and t not in s.classes) else 'let'
            return [f'{v} {x}{": " + s.tipo(t) if vazio else ""} = {valor}']
        if l == 'js':
            return [f'{"let" if muda else "const"} {x} = {valor};']
        lit = t == 'str' and isinstance(no, ast.Constant) and not muda
        if lit:
            s.env[-1][n] = (t, 'lit', None)
        elif t == 'str' and s.especie(no) == 'ref' and not muda:
            s.env[-1][n] = (t, 'ref', None)
        ann = f': {s.tipo(t)}' if vazio else ''
        return [f'let {"mut " if muda or lm else ""}{x}{ann} = {valor};']

    def valor(s, e, t, n=None):
        """O valor para guardar em uma variável de tipo t."""
        l = s.l
        if isinstance(e, L):
            return s.lista(e, n is None or n in s.muta or n in s.troca, t)
        if isinstance(e, ast.Dict):
            return s.dic(e, n is None or n in s.muta or n in s.troca)
        if isinstance(e, ast.Call) and isinstance(e.func, ast.Name) and e.func.id == 'set':
            return s.lista(ast.List([]), True, t)
        if l == 'rs':
            if t == 'str' and n is not None and n not in s.troca and s.especie(e) in ('lit', 'ref'):
                return s.ex(e)
            return s.ex(e, 'own')
        if l == 'java' and isinstance(e, ast.ListComp) and (n is None or n in s.muta or n in s.troca):
            return f'new ArrayList<>({s.ex(e)})'
        if l == 'kt' and (isinstance(e, ast.ListComp) or (isinstance(e, ast.Call) and isinstance(e.func, ast.Attribute) and e.func.attr == 'split')) and (n is None or n in s.muta or n in s.troca):
            return s.ex(e) + '.toMutableList()'
        return s.ex(e)

    def pergunta(s, e):
        """Tira o input de dentro da expressão. Devolve (ordens antes, texto da expressão que lê)."""
        l = s.l
        q = s.ex(e.args[0]) if e.args else '""'
        if l == 'java':
            s.teclado = True
            return [f'System.out.print({q});'], 'teclado.nextLine()'
        if l == 'kt':
            return [f'print({q})'], 'readln()'
        if l == 'cs':
            return [f'Console.Write({q});'], 'Console.ReadLine()'
        if l == 'swift':
            return [f'print({q}, terminator: "")'], 'readLine() ?? ""'
        return [], f'pergunta({q})' if l == 'rs' else f'prompt({q})'

    def ordem(s, n):
        l = s.l
        if isinstance(n, (ast.Assign, ast.AnnAssign)):
            a = n.targets[0] if isinstance(n, ast.Assign) else n.target
            v = n.value
            if isinstance(a, ast.Tuple):  # a, b = b, a
                return s.permuta(a, v)
            # input, sozinho ou dentro de int() e float()
            q = v
            conv = None
            if isinstance(q, ast.Call) and isinstance(q.func, ast.Name) and q.func.id in ('int', 'float') and isinstance(q.args[0], ast.Call) and isinstance(q.args[0].func, ast.Name) and q.args[0].func.id == 'input':
                conv, q = q.func.id, q.args[0]
            if isinstance(q, ast.Call) and isinstance(q.func, ast.Name) and q.func.id == 'input':
                antes, le = s.pergunta(q)
                t = conv or 'str'
                if conv:
                    D = {'java': f'{"Integer.parseInt" if conv == "int" else "Double.parseDouble"}({le})', 'kt': f'{le}.to{"Int" if conv == "int" else "Double"}()', 'cs': f'{"int" if conv == "int" else "double"}.Parse({le})', 'swift': f'{"Int" if conv == "int" else "Double"}({le})!', 'rs': f'{le}.parse::<{"i32" if conv == "int" else "f64"}>().unwrap()', 'js': f'Number({le})'}
                    le = D[l]
                if s.acha(a.id):
                    return antes + [s.linha(f'{s.nome(a.id)} = {le}')]
                return antes + s.declara(a.id, t, le, ast.JoinedStr([]))
            if isinstance(a, ast.Name) and not s.acha(a.id):
                t = tipo_de(n.annotation) if isinstance(n, ast.AnnAssign) else s.tp(v)
                if isinstance(v, ast.Call) and isinstance(v.func, ast.Attribute) and v.func.attr == 'pop' and l == 'cs':
                    b = s.ex(v.func.value)
                    i, j = ('0', '0') if v.args else ('^1', f'{b}.Count - 1')
                    return s.declara(a.id, t, f'{b}[{i}]', v) + [f'{b}.RemoveAt({j});']
                if isinstance(v, ast.Call) and isinstance(v.func, ast.Name) and v.func.id == 'sorted':
                    return s.ordenada(a.id, t, v)
                return s.declara(a.id, t, s.valor(v, t, a.id), v)
            if l == 'cs' and isinstance(v, ast.Call) and isinstance(v.func, ast.Attribute) and v.func.attr == 'pop' and s.tp(v.func.value) != 'str':
                b = s.ex(v.func.value)
                i, j = ('0', '0') if v.args else ('^1', f'{b}.Count - 1')
                return [f'{s.ex(a)} = {b}[{i}];', f'{b}.RemoveAt({j});']
            return s.guarda(a, v)
        if isinstance(n, ast.AugAssign):
            op = {ast.Add: '+', ast.Sub: '-', ast.Mult: '*', ast.Div: '/', ast.Mod: '%', ast.FloorDiv: '/'}[type(n.op)]
            t = s.tp(n.target)
            if isinstance(n.target, ast.Subscript) or (l == 'js' and isinstance(n.op, ast.FloorDiv)):
                b = s.tp(n.target.value) if isinstance(n.target, ast.Subscript) else None
                if l == 'java' or isinstance(n.op, ast.FloorDiv) and l == 'js' or (b and b[0] == 'dict' and l in ('js', 'kt', 'rs', 'swift')):
                    if l == 'rs' and b and b[0] == 'dict':
                        return [f'*{s.ex(n.target.value)}.get_mut({s.chave(n.target.slice)}).unwrap() {op}= {s.ex(n.value)};']
                    if l == 'swift':
                        return [f'{s.ex(n.target)} {op}= {s.ex(n.value)}']
                    return s.guarda(n.target, ast.BinOp(n.target, n.op, n.value))
            x = s.ex(n.target)
            if t == 'str':
                if l == 'rs':
                    if s.tp(n.value) == 'char':
                        return [f'{x}.push({s.ex(n.value)});']
                    return [f'{x}.push_str({s.ex(n.value, "ref")});']
                if l == 'swift' and s.tp(n.value) == 'char':
                    return [f'{x}.append({s.ex(n.value)})']
            if isinstance(n.value, ast.Constant) and n.value.value == 1 and op in '+-' and l in ('java', 'cs', 'js', 'kt'):
                return [s.linha(x + op * 2)]
            return [s.linha(f'{x} {op}= {s.ex(n.value)}')]
        if isinstance(n, ast.Expr):
            return s.solta(n.value)
        if isinstance(n, ast.If):
            c = s.ex(n.test)
            B = s.bloco(f'if ({c})' if l not in ('swift', 'rs') else f'if {c}', n.body)
            if n.orelse:
                if len(n.orelse) == 1 and isinstance(n.orelse[0], ast.If):
                    R = s.ordem(n.orelse[0])
                    B = B[:-1] + ['} else ' + R[0]] + R[1:]
                else:
                    R = s.bloco('else', n.orelse)
                    B = B[:-1] + ['} else {'] + R[1:]
            return B
        if isinstance(n, ast.While):
            if isinstance(n.test, ast.Constant):
                return s.bloco('loop' if l == 'rs' else 'while true' if l == 'swift' else 'while (true)', n.body)
            c = s.ex(n.test)
            return s.bloco(f'while {c}' if l in ('swift', 'rs') else f'while ({c})', n.body)
        if isinstance(n, ast.For):
            return s.laco(n)
        if isinstance(n, ast.Return):
            if n.value is None:
                return [s.linha('return')]
            t = s.volta
            if l == 'rs':
                return [f'return {s.ex(n.value, "own")};']
            if l == 'kt' and isinstance(n.value, ast.Name) and isinstance(t, tuple) and t[0] == 'list' and (s.acha(n.value.id) or (0, 0))[1] == 'ref' and n.value.id not in s.muta:
                return [f'return {s.nome(n.value.id)}.toMutableList()']
            return [s.linha(f'return {s.valor(n.value, t)}')]
        if isinstance(n, ast.Break):
            return [s.linha('break')]
        if isinstance(n, ast.Continue):
            return [s.linha('continue')]
        if isinstance(n, ast.Delete):
            a = n.targets[0]
            b, k = s.ex(a.value), s.ex(a.slice)
            if s.tp(a.value)[0] == 'dict':
                return [s.linha({'java': f'{b}.remove({k})', 'kt': f'{b}.remove({k})', 'cs': f'{b}.Remove({k})', 'swift': f'{b}[{k}] = nil', 'rs': f'{b}.remove({s.chave(a.slice)})', 'js': f'{b}.delete({k})'}[l])]
            i = s.indice(a.slice, a.value)
            return [s.linha({'java': f'{b}.remove({i})', 'kt': f'{b}.removeAt({i})', 'cs': f'{b}.RemoveAt({i})', 'swift': f'{b}.remove(at: {i})', 'rs': f'{b}.remove({i})', 'js': f'{b}.splice({i}, 1)'}[l])]
        raise Erro('ordem ' + ast.unparse(n))

    def permuta(s, a, v):
        l, (x, y), (p, q) = s.l, a.elts, v.elts
        if not isinstance(x, ast.Subscript):
            if l in ('cs', 'swift', 'rs', 'js') and s.acha(x.id):
                P, Q = s.ex(p, 'own'), s.ex(q, 'own')
                if l == 'js':
                    return [f'[{s.ex(x)}, {s.ex(y)}] = [{P}, {Q}];']
                return [s.linha(f'({s.ex(x)}, {s.ex(y)}) = ({P}, {Q})')]
            if s.acha(x.id):
                t = s.tp(x)
                r = [s.linha(f'{s.tipo(t) if l == "java" else "val"} novo = {s.ex(q)}')]
                return [*r, s.linha(f'{s.ex(x)} = {s.ex(p)}'), s.linha(f'{s.ex(y)} = novo')]
            return [z for i, j in zip(a.elts, v.elts) for z in s.ordem(ast.Assign([i], j))]
        b = s.ex(x.value)
        i, j = s.indice(x.slice, x.value), s.indice(y.slice, y.value)
        t = s.tp(x)
        return {
            'java': [f'Collections.swap({b}, {i}, {j});'],
            'kt': [f'val guardado = {b}[{i}]', f'{b}[{i}] = {b}[{j}]', f'{b}[{j}] = guardado'],
            'cs': [f'({b}[{i}], {b}[{j}]) = ({b}[{j}], {b}[{i}]);'],
            'swift': [f'{b}.swapAt({i}, {j})'],
            'rs': [f'{b}.swap({i}, {j});'],
            'js': [f'[{b}[{i}], {b}[{j}]] = [{b}[{j}], {b}[{i}]];'],
        }[l]

    def ordenada(s, n, t, v):
        l, a = s.l, s.ex(v.args[0])
        x = s.nome(n)
        ta = s.tp(v.args[0])
        s.env[-1][n] = (t, None, None)
        lst = ta[0] == 'list'
        if l == 'java':
            f = a if lst else a + '.keySet()' if ta[0] == 'dict' else a
            return [f'{s.tipo(t)} {x} = new ArrayList<>({f});', f'Collections.sort({x});']
        c = a if lst or ta[0] == 'set' else a + {'kt': '.keys', 'cs': '.Keys', 'swift': '.keys', 'js': '.keys()'}.get(l, '')
        if l == 'kt':
            return [f'val {x} = {c}.sorted()' + ('.toMutableList()' if n in s.muta else '')]
        if l == 'cs':
            return [f'{s.tipo(t)} {x} = {c}.Order().ToList();']
        if l == 'swift':
            return [f'{"var" if n in s.muta else "let"} {x} = {c}.sorted()']
        if l == 'js':
            return [f'const {x} = [...{c}].sort({"(a, b) => a - b" if t[1] in ("int", "float") else ""});']
        if lst:
            return [f'let mut {x} = {a}.{"to_vec" if s.especie(v.args[0]) == "ref" else "clone"}();', f'{x}.sort();']
        return [f'let {x}: Vec<{s.dentro(t[1])}> = {a}.{"keys()" if ta[0] == "dict" else "iter()"}.cloned().collect();']

    def guarda(s, a, v):
        l = s.l
        if isinstance(a, ast.Subscript):
            t = s.tp(a.value)
            b = s.ex(a.value)
            if t[0] == 'dict':
                k, x = s.ex(a.slice), s.ex(v)
                return [s.linha({'java': f'{b}.put({k}, {x})', 'kt': f'{b}[{k}] = {x}', 'cs': f'{b}[{k}] = {x}', 'swift': f'{b}[{k}] = {x}', 'rs': f'{b}.insert({s.ex(a.slice, "dentro")}, {s.ex(v, "dentro")})', 'js': f'{b}.set({k}, {x})'}[l])]
            i = s.indice(a.slice, a.value)
            x = s.ex(v, 'dentro')
            return [s.linha(f'{b}.set({i}, {x})' if l == 'java' else f'{b}[{i}] = {x}')]
        t = s.tp(a)
        x = s.valor(v, t)
        pre = ''
        if isinstance(a, ast.Attribute) and isinstance(a.value, ast.Name) and a.value.id == 'self' and l in ('java', 'kt', 'cs', 'swift') and s.acha(a.attr):
            pre = {'java': 'this.', 'kt': 'this.', 'swift': 'self.', 'cs': ''}[l]
        return [s.linha(f'{pre}{s.ex(a)} = {x}')]

    def mostra(s, A):
        l = s.l
        if not A:
            return [{'java': 'System.out.println();', 'kt': 'println()', 'cs': 'Console.WriteLine();', 'swift': 'print()', 'rs': 'println!();', 'js': 'console.log("");'}[l]]
        if len(A) > 1:
            P = []
            for i, a in enumerate(A):
                if i:
                    P.append(ast.Constant(' '))
                P += a.values if isinstance(a, ast.JoinedStr) else [a] if isinstance(a, ast.Constant) and isinstance(a.value, str) else [ast.FormattedValue(a, -1, None)]
            J = []
            for p in P:
                if J and isinstance(p, ast.Constant) and isinstance(J[-1], ast.Constant):
                    J[-1] = ast.Constant(str(J[-1].value) + str(p.value))
                else:
                    J.append(p)
            a = ast.JoinedStr(J)
        else:
            a = A[0]
        if s.tp(a) in ('float', 'bool') or isinstance(s.tp(a), tuple):
            raise Erro('print sem formato: ' + ast.unparse(a))
        if l == 'rs':
            if isinstance(a, ast.Constant) and isinstance(a.value, str):
                return [f'println!({s.lit(a.value).replace("{", "{{").replace("}", "}}")});']
            if isinstance(a, ast.BinOp) and s.tp(a) == 'str' and isinstance(a.op, ast.Add):
                return [f'println!({s.conta(a)[8:-1]});']
            if isinstance(a, ast.JoinedStr):
                return [f'println!({s.formato(a.values)});']
            return [f'println!({s.formato([ast.FormattedValue(a, -1, None)])});']
        x = s.ex(a)
        return [{'java': f'System.out.println({x});', 'kt': f'println({x})', 'cs': f'Console.WriteLine({x});', 'swift': f'print({x})', 'js': f'console.log({x});'}[l]]

    def solta(s, e):
        l, f = s.l, e.func
        if isinstance(f, ast.Name) and f.id == 'print':
            return s.mostra(e.args)
        if isinstance(f, ast.Attribute) and not (isinstance(f.value, ast.Name) and f.value.id == 'self'):
            t = s.tp(f.value)
            m = f.attr
            if isinstance(t, tuple) and m in MUDA_LISTA:
                b = s.ex(f.value)
                x = (s.lista(e.args[0], True, t[1]) if isinstance(e.args[0], L) else s.ex(e.args[0], 'dentro')) if e.args else ''
                if m == 'append':
                    return [s.linha({'java': f'{b}.add({x})', 'kt': f'{b}.add({x})', 'cs': f'{b}.Add({x})', 'swift': f'{b}.append({x})', 'rs': f'{b}.push({x})', 'js': f'{b}.push({x})'}[l])]
                if m == 'add':
                    return [s.linha({'java': f'{b}.add({x})', 'kt': f'{b}.add({x})', 'cs': f'{b}.Add({x})', 'swift': f'{b}.insert({x})', 'rs': f'{b}.insert({x})', 'js': f'{b}.add({x})'}[l])]
                if m == 'discard':
                    return [s.linha({'java': f'{b}.remove({x})', 'kt': f'{b}.remove({x})', 'cs': f'{b}.Remove({x})', 'swift': f'{b}.remove({x})', 'rs': f'{b}.remove({s.chave(e.args[0])})', 'js': f'{b}.delete({x})'}[l])]
                if m == 'insert':
                    i, y = s.indice(e.args[0]), s.ex(e.args[1], 'dentro')
                    return [s.linha({'java': f'{b}.add({i}, {y})', 'kt': f'{b}.add({i}, {y})', 'cs': f'{b}.Insert({i}, {y})', 'swift': f'{b}.insert({y}, at: {i})', 'rs': f'{b}.insert({i}, {y})', 'js': f'{b}.unshift({y})' if i == '0' else f'{b}.splice({i}, 0, {y})'}[l])]
                if m == 'clear':
                    return [s.linha(f'{b}.length = 0' if l == 'js' and t[0] == 'list' else b + {'cs': '.Clear()', 'swift': '.removeAll()'}.get(l, '.clear()'))]
                if m == 'reverse':
                    return [s.linha({'java': f'Collections.reverse({b})', 'cs': f'{b}.Reverse()'}.get(l, f'{b}.reverse()'))]
                if m == 'sort':
                    return s.ordena_lista(b, t[1], e)
                if m == 'pop' and l == 'cs':
                    return [f'{b}.RemoveAt({"0" if e.args else b + ".Count - 1"});']
                if m == 'pop' and l == 'rs' and not e.args:
                    return [f'{b}.pop();']
        return [s.linha(s.ex(e))]

    def ordena_lista(s, b, t, e):
        l = s.l
        K = {k.arg: k.value for k in e.keywords}
        inv = 'reverse' in K
        if 'key' not in K:
            num = t in ('int', 'float')
            if inv:
                return [s.linha({'java': f'{b}.sort(Collections.reverseOrder())', 'kt': f'{b}.sortDescending()', 'cs': f'{b} = {b}.OrderDescending().ToList()', 'swift': f'{b}.sort(by: >)', 'rs': f'{b}.sort_by(|a, b| b.cmp(a))', 'js': f'{b}.sort((a, b) => b - a)' if num else f'{b}.sort().reverse()'}[l])]
            return [s.linha({'java': f'Collections.sort({b})', 'cs': f'{b}.Sort()', 'js': f'{b}.sort((a, b) => a - b)' if num else f'{b}.sort()'}.get(l, f'{b}.sort()'))]
        lam = K['key']
        x = lam.args.args[0].arg

        def de(n):
            s.env.append({x: (t, 'ref', 'String')})
            velho, s.nome0 = s.nome, None
            c = s.ex(lam.body)
            tt = s.tp(lam.body)
            s.env.pop()
            return re.sub(rf'\b{s.nome(x)}\b', n, c), tt
        A, tt = de('a')
        B, _ = de('b')
        I, _ = de('it')
        X, _ = de(s.nome(x))
        P, Q = (B, A) if inv else (A, B)
        num = tt == 'int'
        if l == 'java':
            return [f'{b}.sort((a, b) -> {P} - {Q});' if num else f'{b}.sort((a, b) -> {P}.compareTo({Q}));']
        if l == 'kt':
            return [f'{b}.sortBy{"Descending" if inv else ""} {{ {I} }}']
        if l == 'cs':
            return [f'{b} = {b}.OrderBy{"Descending" if inv else ""}({s.nome(x)} => {X}).ToList();']
        if l == 'swift':
            return [f'{b}.sort {{ {re.sub(r"^a", "$0", A) if A.startswith("a") else A.replace("a.", "$0.")} {">" if inv else "<"} {re.sub(r"^b", "$1", B) if B.startswith("b") else B.replace("b.", "$1.")} }}']
        if l == 'js':
            return [f'{b}.sort((a, b) => {P} - {Q});' if num else f'{b}.sort((a, b) => ({P} < {Q} ? -1 : 1));']
        fr = lambda z: f'({z})' if ' ' in z else z
        return [f'{b}.sort_by(|a, b| {fr(P)}.cmp(&{fr(Q)}));']

    def laco(s, n):
        l, it = s.l, n.iter
        if isinstance(n.target, ast.Tuple):
            raise Erro('for com duas variáveis')
        v = n.target.id
        x = s.nome(v) if v != '_' else ('_' if l in ('swift', 'rs') else 'i')
        if isinstance(it, ast.Call) and isinstance(it.func, ast.Name) and it.func.id == 'range':
            a = it.args[0] if len(it.args) > 1 else ast.Constant(0)
            z = it.args[1] if len(it.args) > 1 else it.args[0]
            p = ast.literal_eval(it.args[2]) if len(it.args) > 2 else 1
            novo = {} if v == '_' else {v: ('int', None, None)}
            A, Z = s.ex(a), s.ex(z)
            # O fim que já traz o + 1 fica mais claro com menor ou igual
            fecha = None
            if isinstance(z, ast.BinOp) and isinstance(z.op, ast.Add) and isinstance(z.right, ast.Constant) and z.right.value == 1:
                fecha = s.ex(z.left)
            elif isinstance(z, ast.Constant) and isinstance(a, ast.Constant) and a.value > 0:
                fecha = str(z.value - 1)
            if l in ('java', 'cs', 'js'):
                tipo = 'let' if l == 'js' else 'int'
                if p > 0:
                    c = f'{x} <= {fecha}' if fecha else f'{x} < {Z}'
                    q = f'{x}++' if p == 1 else f'{x} += {p}'
                else:
                    c = f'{x} >= 0' if Z == '-1' else f'{x} > {Z}'
                    q = f'{x}--' if p == -1 else f'{x} -= {-p}'
                return s.bloco(f'for ({tipo} {x} = {A}; {c}; {q})', n.body, novo)
            if l == 'kt':
                if p > 0:
                    r = (f'{A}..{fecha}' if fecha else f'{A}..<{s.par(z, 6)}') + (f' step {p}' if p != 1 else '')
                else:
                    r = f'{A} downTo ' + ('0' if Z == '-1' else str(z.value + 1) if isinstance(z, ast.Constant) else f'{Z} + 1') + (f' step {-p}' if p != -1 else '')
                return s.bloco(f'for ({x} in {r})', n.body, novo)
            if l == 'swift':
                if p == 1:
                    r = f'{A}...{fecha}' if fecha else f'{A}..<{Z}'
                else:
                    r = f'stride(from: {A}, to: {Z}, by: {p})'
                return s.bloco(f'for {x} in {r}', n.body, novo)
            if p > 0:
                r = f'{A}..={fecha}' if fecha else f'{A}..{s.par(z, 8)}'
                if p != 1:
                    r = f'({r}).step_by({p})'
            else:
                m = '0' if Z == '-1' else str(z.value + 1) if isinstance(z, ast.Constant) else f'{Z} + 1'
                r = f'({m}..={A}).rev()' + (f'.step_by({-p})' if p != -1 else '')
            return s.bloco(f'for {x} in {r}', n.body, novo)
        chaves = isinstance(it, ast.Call) and isinstance(it.func, ast.Name) and it.func.id == 'sorted'
        fonte = it.args[0] if chaves else it
        t = s.tp(fonte)
        b = s.par(fonte, 9)
        i = 'char' if t == 'str' else t[1]
        mexe = v in s.mudados(n.body)
        novo = {v: (i, None if i in SIMPLES else 'ref', 'String' if s.dono else None)}
        if t == 'str':
            F = {'java': f'for (char {x} : {b}.toCharArray())', 'kt': f'for ({x} in {b})', 'cs': f'foreach (char {x} in {b})', 'swift': f'for {x} in {b}', 'rs': f'for {x} in {b}.chars()', 'js': f'for (const {x} of {b})'}[l]
            return s.bloco(F, n.body, novo)
        if chaves:
            d = t[0] == 'dict'
            num = i in ('int', 'float')
            if t[0] == 'list':
                F = {'java': f'for ({s.tipo(i)} {x} : {b}.stream().sorted().toList())', 'kt': f'for ({x} in {b}.sorted())', 'cs': f'foreach ({s.tipo(i)} {x} in {b}.Order())', 'swift': f'for {x} in {b}.sorted()', 'js': f'for (const {x} of [...{b}].sort({"(a, b) => a - b" if num else ""}))'}
                if l == 'rs':
                    raise Erro('for em sorted(lista)')
                return s.bloco(F[l], n.body, novo)
            F = {'java': f'for ({s.tipo(i)} {x} : new {"TreeMap" if d else "TreeSet"}<>({b}){".keySet()" if d else ""})', 'kt': f'for ({x} in {b}{".keys" if d else ""}.sorted())', 'cs': f'foreach ({s.tipo(i)} {x} in {b}{".Keys" if d else ""}.Order())', 'swift': f'for {x} in {b}{".keys" if d else ""}.sorted()', 'rs': f'for {"&" if i in SIMPLES or (i == "str" and not s.dono) else ""}{x} in {b}.{"keys" if d else "iter"}()', 'js': f'for (const {x} of [...{b}{".keys()" if d else ""}].sort({"(a, b) => a - b" if num else ""}))'}[l]
            return s.bloco(F, n.body, novo)
        if l == 'rs' and isinstance(fonte, L):
            i2 = None if i in SIMPLES or i in s.classes else 'ref'
            return s.bloco(f'for {x} in [{", ".join(s.ex(z) for z in fonte.elts)}]', n.body, {v: (i, i2, None)})
        if l == 'cs' and isinstance(fonte, L):
            b = f'new{" " + s.tipo(i) if isinstance(i, tuple) else ""}[] {{ ' + b[1:-1] + ' }'
        if t[0] != 'list':
            raise Erro('percorra dicionários e conjuntos com sorted()')
        cp = i in SIMPLES or (i == 'str' and not s.dono)
        novo2 = novo if l != 'rs' or s.dono or i != 'str' else {v: ('str', 'ref', None)}
        e = s.especie(fonte) if l == 'rs' else ''
        pre = '' if e == 'ref' else '&mut ' if mexe else '&'
        F = {'java': f'for ({s.tipo(i)} {x} : {b})', 'kt': f'for ({x} in {b})', 'cs': f'foreach ({s.tipo(i)} {x} in {b})', 'swift': f'for {x} in {b}', 'rs': f'for {"&" if cp else ""}{x} in {pre}{b}', 'js': f'for (const {x} of {b})'}[l]
        return s.bloco(F, n.body, novo2)

    # ---------- declarações
    def corpo(s, B, par, muda, volta):
        """Prepara a análise de um corpo de função."""
        antes = (s.env, s.muta, s.troca)
        s.env = [{p: (t, None if t in SIMPLES else 'ref', None) for p, t in par}]
        s.volta = volta
        s.analisa(B)
        r = s.bloco('', B)[1:-1]
        s.env, s.muta, s.troca = antes
        return r

    def analisa(s, B):
        vistos, s.troca = {}, set()

        def anda(C, prof):
            for n in C:
                if isinstance(n, (ast.Assign, ast.AnnAssign, ast.AugAssign)):
                    A = n.targets if isinstance(n, ast.Assign) else [n.target]
                    for a in A:
                        for x in a.elts if isinstance(a, ast.Tuple) else [a]:
                            if isinstance(x, ast.Name):
                                if isinstance(n, ast.AugAssign) or any(x.id in v for v in prof):
                                    s.troca.add(x.id)
                                prof[-1].add(x.id)
                if s.l == 'cs' and isinstance(n, ast.Expr) and isinstance(n.value, ast.Call) and getattr(n.value.func, 'attr', '') == 'sort':
                    pass
                for k in ('body', 'orelse'):
                    if getattr(n, k, None):
                        anda(getattr(n, k), prof + [set()])
        anda(B, [set(s.env[0])])
        s.muta = s.mudados(B)

    def funcao(s, n, q, classe=None):
        l = s.l
        muda = q.get('mpar') if classe else q['muda']
        P = []
        for p, t in q['par']:
            x = s.nome(p)
            m = p in (muda or set())
            if l in ('java', 'cs'):
                P.append(f'{s.tipo(t)} {x}')
            elif l == 'kt':
                P.append(f'{x}: {s.tipo(t, muda=m)}')
            elif l == 'swift':
                P.append(f'_ {x}: {"inout " if m and isinstance(t, tuple) else ""}{s.tipo(t)}')
            elif l == 'js':
                P.append(x)
            elif t in SIMPLES:
                P.append(f'{x}: {s.tipo(t)}')
            elif t == 'str':
                P.append(f'{x}: &str')
            elif isinstance(t, tuple) and t[0] == 'list' and not m:
                P.append(f'{x}: &[{s.dentro(t[1])}]')
            else:
                P.append(f'{x}: {"&mut " if m else "&"}{s.tipo(t)}')
        v, nome = q['volta'], s.func(n.name)
        i = ', '.join(P)
        if l == 'java':
            c = f'{"" if classe else "static "}{s.tipo(v)} {nome}({i})'
        elif l == 'cs':
            c = f'{"public " if classe else ""}{s.tipo(v)} {nome}({i})'
        elif l == 'kt':
            c = f'fun {nome}({i})' + ('' if v == 'None' else f': {s.tipo(v)}')
        elif l == 'swift':
            c = f'func {nome}({i})' + ('' if v == 'None' else f' -> {s.tipo(v)}')
        elif l == 'js':
            c = f'{"" if classe else "function "}{nome}({i})'
        else:
            eu = ['&mut self' if q['muda'] else '&self'] if classe else []
            r = s.tipo(v) if v != 'None' else ''
            if v == ('list', 'str') and not s.dono:
                raise Erro('devolve lista de textos')
            c = f'fn {nome}({", ".join(eu + P)})' + (f' -> {r}' if r else '')
        B = s.corpo(n.body, q['par'], muda, v)
        # A última linha de uma função em Rust é o valor, sem return
        if l == 'rs' and B and B[-1].strip().startswith('return ') and not B[-1].startswith(' ' * 5):
            B[-1] = B[-1].replace('return ', '', 1).rstrip(';')
        if l == 'kt' and len(B) == 1 and B[0].strip().startswith('return '):
            return [c + ' = ' + B[0].strip()[7:]]
        return [c + ' {', *B, '}']

    def tipo_novo(s, n):
        l, nome, c = s.l, n.name, s.classes[n.name]
        s.classe = nome
        P = [(k, t) for k, t in c['campos'].items() if k not in c['ini']]
        I = [(k, c['campos'][k], v) for k, v in c['ini'].items()]
        R = '  ' if l == 'js' else '    '
        s.env = [{}]
        M = [s.funcao(m['no'], m, True) for m in c['met'].values()]
        s.env = [{}]
        met = [x for f in M for x in ['', *f]]
        rec = lambda B: [R + x if x else x for x in B]
        ini = lambda t, v: s.valor(v, t)
        if l == 'java':
            B = [f'{s.tipo(t)} {s.nome(k)};' for k, t in P] + [f'{s.tipo(t)} {s.nome(k)} = {ini(t, v)};' for k, t, v in I]
            if P:
                B += ['', f'{nome}({", ".join(f"{s.tipo(t)} {s.nome(k)}" for k, t in P)}) {{', *[f'    this.{s.nome(k)} = {s.nome(k)};' for k, _ in P], '}']
            return [f'class {nome} {{', *rec(B + met), '}']
        if l == 'kt':
            v = lambda k: 'var' if k in c['muda'] else 'val'
            cab = f'class {nome}' + (f'({", ".join(f"{v(k)} {s.nome(k)}: {s.tipo(t)}" for k, t in P)})' if P else '')

            def val(t, x):
                y = ini(t, x)
                return y.replace('()', f'<{", ".join(s.tipo(a, True) for a in t[1:])}>()') if isinstance(t, tuple) and y.endswith('()') else y
            B = [f'{v(k)} {s.nome(k)} = {val(t, x)}' for k, t, x in I] + met
            if B and not B[0]:
                B = B[1:]
            return [cab + ' {', *rec(B), '}'] if B else [cab]
        if l == 'cs':
            cab = f'class {nome}' + (f'({", ".join(f"{s.tipo(t)} {s.nome(k)}" for k, t in P)})' if P else '')
            B = [f'public {s.tipo(t)} {pascal(k)} = {s.nome(k)};' for k, t in P] + [f'public {s.tipo(t)} {pascal(k)} = {ini(t, v)};' for k, t, v in I]
            return [cab + ' {', *rec(B + met), '}']
        if l == 'swift':
            v = lambda k: 'var' if k in c['muda'] or '*' + k in c['muda'] else 'let'
            B = [f'{v(k)} {s.nome(k)}: {s.tipo(t)}' for k, t in P] + [f'{v(k)} {s.nome(k)}{": " + s.tipo(t) if isinstance(t, tuple) else ""} = {ini(t, x)}' for k, t, x in I]
            if P:
                B += ['', f'init({", ".join(f"{s.nome(k)}: {s.tipo(t)}" for k, t in P)}) {{', *[f'    self.{s.nome(k)} = {s.nome(k)}' for k, _ in P], '}']
            return [f'class {nome} {{', *rec(B + met), '}']
        if l == 'js':
            B = [f'constructor({", ".join(s.nome(k) for k, _ in P)}) {{', *[f'  this.{s.nome(k)} = {s.nome(k)};' for k, _ in P], *[f'  this.{s.nome(k)} = {ini(t, v)};' for k, t, v in I], '}']
            return [f'class {nome} {{', *rec(B + met), '}']
        E = []
        for k, t in P:
            E.append(f'{k}: {k}.to_string()' if t == 'str' else k)
        for k, t, v in I:
            E.append(f'{k}: {ini(t, v)}')
        cam = lambda t: 'String' if t == 'str' else s.tipo(t)
        N = [f'fn novo({", ".join(f"{k}: " + ("&str" if t == "str" else s.tipo(t)) for k, t in P)}) -> {nome} {{']
        um = f'    {nome} {{ {", ".join(E)} }}'
        N += [um, '}'] if len(um) < 60 else [f'    {nome} {{', *[f'        {x},' for x in E], '    }', '}']
        der = ['#[derive(Clone)]'] if s.dono else []
        return [*der, f'struct {nome} {{', *[f'    {k}: {cam(t)},' for k, t in c['campos'].items()], '}', '', f'impl {nome} {{', *rec(N + met), '}']

    def tudo(s, cod):
        mod = ast.parse(cod)
        s.prepara(mod)
        D = []
        for n in mod.body:
            if isinstance(n, ast.ClassDef):
                D.append(s.tipo_novo(n))
            elif isinstance(n, ast.FunctionDef):
                s.classe = None
                D.append(s.funcao(n, s.funcs[n.name]))
        s.classe = None
        B = [n for n in mod.body if not isinstance(n, (ast.ClassDef, ast.FunctionDef))]
        s.env = [{}]
        s.volta = 'None'
        s.analisa(B)
        C = []
        ant = None
        for n in B:
            # Mantém as linhas em branco e os comentários de quem escreveu
            if ant is not None:
                C += [''] * (1 if n.lineno - ant > 1 else 0)
            C += s.ordem(n)
            ant = n.end_lineno
        if s.teclado:
            C.insert(0, 'Scanner teclado = new Scanner(System.in);')
        C = s.chaves(C)
        D = [s.chaves(d) for d in D]
        decl = '\n\n'.join('\n'.join(d) for d in D)
        corpo = '\n'.join(C)
        if s.l == 'rs':
            t = decl + corpo
            u = sorted({x for x in ('HashMap', 'BTreeMap', 'HashSet', 'BTreeSet') if x in t})
            pre = [f'use std::collections::{u[0] if len(u) == 1 else "{" + ", ".join(u) + "}"};'] if u else []
            if 'pergunta(' in t:
                pre.append('@@pergunta')
            decl = '\n\n'.join(pre + ([decl] if decl else []))
        return decl, corpo


def traduz(cod, l):
    """(declarações, corpo). No Rust, devolve a lista das versões possíveis, da mais simples à mais segura."""
    if l != 'rs':
        return Tradutor(l).tudo(cod)
    R, err = [], None
    for dono in (False, True):
        try:
            R.append(Tradutor('rs', dono).tudo(cod))
        except Erro as e:
            err = e
    if not R:
        raise err
    return R


if __name__ == '__main__':
    import sys
    c = open(sys.argv[1], encoding='utf-8').read()
    for l in sys.argv[2:] or ['java', 'kt', 'cs', 'swift', 'rs', 'js']:
        r = traduz(c, l)
        for d, b in r if l == 'rs' else [r]:
            print('=====', l)
            print(d + '\n---\n' + b if d else b)


def _mapa(x):
    """Para cada letra da linha: a profundidade nos parênteses, ou -1 dentro de um texto."""
    r, p, q, i = [], 0, '', 0
    while i < len(x):
        c = x[i]
        if q:
            r.append(-1)
            if c == '\\' and i + 1 < len(x):
                r.append(-1)
                i += 1
            elif c == q:
                q = ''
        elif c in '"`' or c == "'" and re.match(r"'(\\?.)'", x[i:]):
            q = c
            r.append(-1)
        else:
            if c in ')]}':
                p -= 1
            r.append(p)
            if c in '([{':
                p += 1
        i += 1
    return r


def dobra(x, l, limite=88):
    """Quebra uma linha comprida em um lugar natural: na corrente de chamadas, na lista ou no operador."""
    if len(x) <= limite or l == 'swift' and '\\(' in x or l == 'kt' and '${' in x:
        return [x]
    m, ini = _mapa(x), re.match(r' *', x)[0]
    corta = lambda P: [y.rstrip() if k == 0 else ini + '    ' + y.strip() for k, y in enumerate(x[a:b] for a, b in zip([0] + P, P + [len(x)]))]
    for f in range(0, 3):
        ops = [k + (0 if x[k + 1] in '&|' else 3) for k in range(len(x) - 4) if m[k] == f and x[k:k + 4] in (' && ', ' || ')] or [k + 3 for k in range(len(x) - 3) if m[k] == f and x[k:k + 3] in (' - ', ' + ')]
        elos = [k for k in range(1, len(x)) if m[k] == f and re.match(r'\.\w+(::<[^(]*>)?[({]', x[k:])]
        elos = [k for k in elos if not x[:k].strip() in ('System', 'System.out', 'Console', 'console')][1:]
        if ops:
            um = corta([ops[-1] if len(ops) < 3 else ops[len(ops) // 2]])
            return um if max(map(len, um)) <= limite else corta(ops)
        if elos and not ops:
            return corta(elos)
        v = [k + 2 for k in range(len(x)) if m[k] == f + 1 and x[k:k + 2] == ', ']
        if v:
            # Só as vírgulas do mesmo par de parênteses
            a = max(k for k in range(v[0]) if m[k] == f and x[k] in '([{')
            z = next(k for k in range(a + 1, len(x)) if m[k] == f and x[k] in ')]}')
            v = [k for k in v if a < k < z]
            if z - a < (24 if len(v) > 1 else 50):
                continue
            o, linha = [x[:a + 1]], ini + '    '
            for p in (x[p:q].strip() for p, q in zip([a + 1] + v, v + [z])):
                if len(linha) + len(p) + 1 > limite - 4 and linha.strip():
                    o.append(linha.rstrip())
                    linha = ini + '    '
                linha += p + ' '
            o += [linha.rstrip()] + dobra(ini + x[z:], l, limite)
            return [w for k in o for w in ([k] if len(k) <= limite else dobra(k, l, limite) if k != x else [k])]
    k = x.find(' = ')
    return [x[:k + 2], ini + '    ' + x[k + 3:]] if 0 < k and m[k] == 0 and l == 'kt' else [x]
