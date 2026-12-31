"""Transforma licoes/guias/*.md nas páginas de documentação próprias e põe no índice."""
import html, json, os, re
from pygments import lex
from pygments.lexers import PythonLexer
from pygments.token import Token
A = os.path.dirname(os.path.abspath(__file__)); O = A + '/../ui/doc/python/'
def cor(t):
    r = ''
    for k, v in lex(t, PythonLexer()):
        c = 'chave' if k in Token.Keyword or k in Token.Operator.Word else 'func' if k in Token.Name.Function or k in Token.Name.Class or k in Token.Name.Builtin else 'num' if k in Token.Number else 'txt' if k in Token.String else 'coment' if k in Token.Comment else ''
        r += f'<span class="k-{c}">{html.escape(v, False)}</span>' if c else html.escape(v, False)
    return r
def li(t):
    P = re.split(r'(`[^`]+`)', t)
    return ''.join(f'<code>{html.escape(p[1:-1], False)}</code>' if p.startswith('`') else re.sub(r'\*([^*]+)\*', r'<em>\1</em>', re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', html.escape(p, False))) for p in P)
def pagina(s):
    L, r, sec, tit, i = s.strip().split('\n'), [], [], '', 0
    while i < len(L):
        x = L[i]
        if x.startswith('```'):
            j = L.index('```', i + 1); c = '\n'.join(L[i + 1:j])
            r.append(f'<div class="py"><pre>{cor(c)}</pre></div>' if x == '```py' else f'<pre>{html.escape(c, False)}</pre>'); i = j + 1; continue
        if x.startswith('# '): tit = x[2:]; r.append(f'<h1>{li(tit)}</h1>')
        elif x.startswith('## '):
            t, a = re.match(r'## (.*?) \{(.*)\}', x).groups(); sec.append([a, t]); r.append(f'<h2 id="{a}">{li(t)}</h2>')
        elif x[:2] in ('- ', '| '):
            j = i
            while j < len(L) and L[j].startswith(x[:2]): j += 1
            if x[0] == '-': r.append('<ul>' + ''.join(f'<li>{li(y[2:])}</li>' for y in L[i:j]) + '</ul>')
            else:
                F = [[li(c.strip()) for c in y.strip('| ').split(' | ')] if not y.startswith('| |') else [''] + [li(c.strip()) for c in y[3:].strip('| ').split(' | ')] for y in L[i:j]]
                r.append('<table><thead><tr>' + ''.join(f'<th>{c}</th>' for c in F[0]) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in f) + '</tr>' for f in F[1:]) + '</tbody></table>')
            i = j; continue
        elif x.startswith('> '): r.append(f'<div class="note"><p>{li(x[2:])}</p></div>')
        elif x.strip(): r.append(f'<p>{li(x)}</p>')
        i += 1
    return '\n'.join(r), tit, sec
idx = [g for g in json.load(open(O + 'indice.json')) if g['g'] not in ('Guias do Programaqui', 'Git e GitHub')]
novos = []
for g, N in (('Guias do Programaqui', 'guia/logica guia/janelas guia/jogos guia/classes guia/testes'), ('Git e GitHub', 'git/inicio git/commits git/voltar git/ramos git/conflitos git/remoto git/github')):
    I = []
    for p in N.split():
        t, tit, sec = pagina(open(f'{A}/guias/{p.replace("/", "-")}.md', encoding='utf-8').read())
        open(O + p.replace('/', '-') + '.html', 'w', encoding='utf-8').write(t); I.append({'p': p, 't': tit, 's': sec, 'nosso': 1})
    novos.append({'g': g, 'L': I})
T = {'howto/sorting': 'Técnicas de ordenação', 'howto/logging': 'Guia do logging', 'howto/regex': 'Guia de expressões regulares', 'howto/functional': 'Programação funcional', 'howto/argparse': 'Tutorial do argparse'}
for g in idx:
    for x in g['L']:
        if x['p'] in T:
            x['t'] = T[x['p']]
            f = O + x['p'].replace('/', '-') + '.html'
            s = open(f, encoding='utf-8').read()
            open(f, 'w', encoding='utf-8').write(re.sub(r'(<h1[^>]*>).*?(</h1>)', lambda m: m[1] + x['t'] + m[2], s, count=1, flags=re.S))
idx[1:1] = novos
json.dump(idx, open(O + 'indice.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print([(g['g'], len(g['L'])) for g in idx])
