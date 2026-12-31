"""Transforma licoes/guias/*.md nas páginas de documentação próprias e põe no índice."""
import html, json, os, re
from pygments import lex
from pygments.lexers import PythonLexer, get_lexer_by_name
from pygments.token import Token
A = os.path.dirname(os.path.abspath(__file__)); O = A + '/../ui/doc/python/'
def cor(t, x=None):
    r = ''
    for k, v in lex(t, x or PythonLexer()):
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
            r.append(f'<div class="py"><pre>{cor(c)}</pre></div>' if x == '```py' else f'<div class="lg"><pre>{cor(c, get_lexer_by_name(x[3:]))}</pre></div>' if x[3:] else f'<pre>{html.escape(c, False)}</pre>'); i = j + 1; continue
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
idx = [g for g in json.load(open(O + 'indice.json')) if g['g'] not in ('Guias do Programaqui', 'Git e GitHub', 'Web', 'Java', 'Kotlin', 'C#', 'Swift', 'Rust')]
novos = []
for g, N in (('Guias do Programaqui', 'guia/logica guia/janelas guia/jogos guia/classes guia/testes'), ('Git e GitHub', 'git/inicio git/commits git/voltar git/ramos git/conflitos git/remoto git/github')):
    I = []
    for p in N.split():
        t, tit, sec = pagina(open(f'{A}/guias/{p.replace("/", "-")}.md', encoding='utf-8').read())
        open(O + p.replace('/', '-') + '.html', 'w', encoding='utf-8').write(t); I.append({'p': p, 't': tit, 's': sec, 'nosso': 1})
    novos.append({'g': g, 'L': I})
# Os guias das outras linguagens saem das próprias lições: a explicação, o exemplo e o resultado
LEX = {'web': 'javascript', 'java': 'java', 'kt': 'kotlin', 'cs': 'csharp', 'swift': 'swift', 'rs': 'rust'}
def textos(n):
    # O que se lê em uma tela, de cima para baixo
    r = [n['v']] if n['t'] == 'texto' else [f'caixa {n["dica"]}' + (f' com {n["v"]}' if n['v'] else '')] if n['t'] == 'campo' else [n.get('v') or 'chave'] if n['t'] in ('chave', 'passo') else []
    return r + [y for k in ('alto', 'f', 'flutua', 'baixo') for x in n.get(k) or [] for y in textos(x)]
VERBO = {'toca': 'tocar em', 'digita': 'escrever em', 'liga': 'mudar', 'desliza': 'mover'}
def acao(a):
    v, _, r = a.partition(' '); q, b, x = r.partition('|')
    return f'{VERBO[v]} {q or "a peça"}' + (f': {x}' if b else '')
def codigo_md(c, l):
    if c[0] == 'tela':
        r = f'```{LEX[l]}\n' + '\n'.join(c[1]) + '\n```'
        for i, t in enumerate(c[2]):
            z = '; '.join(textos(t)).replace('*', '×')
            if z and (i in (0, len(c[2]) - 1)): r += f'\n\n{"No celular" if not i else "Depois de " + ", ".join(map(acao, c[3])).replace("*", "×")}: {z}' + ('' if z[-1] in '.!?:' else '.')
        return r
    if c[0] == 'passos': return '\n'.join('- ' + y for y in c[1])
    if c[0] == 'pagina': return '\n\n'.join(f'```{ {"js": "javascript"}.get(k, k) }\n{t}\n```' for k, t in c[1].items())
    if c[0] == 'prog': return f'```{"css" if c[3] == "css" else LEX[l]}\n' + '\n'.join(c[1]) + '\n```' + ('\n\nMostra:\n\n```\n' + '\n'.join(c[2]) + '\n```' if c[2] else '')
    raise ValueError(c[0])
for l, nome in (('web', 'Web'), ('java', 'Java'), ('kt', 'Kotlin'), ('cs', 'C#'), ('swift', 'Swift'), ('rs', 'Rust')):
    U = json.loads(open(f'{A}/../ui/dados/{l}.js', encoding='utf-8').read().split('export default ', 1)[1].rstrip().rstrip(';'))
    I = []
    for i, u in enumerate(U, 1):
        s = f'# {u["nome"]}' + ('' if nome.split()[0] in u['nome'] else f' em {nome}' if l != 'web' else '')
        for k, x in enumerate(u['L'], 1):
            s += f'\n\n## {x["t"]} {{l{k}}}\n\n{x["o"]}.'
            for f, c in x['aula']: s += f'\n\n{f}\n\n{codigo_md(c, l)}'
            if x.get('d'): s += f'\n\n> Lembrete: {x["d"]}'
            if x.get('tipo') in ('programa', 'pagina') and x.get('p'): s += '\n\n**Exercício:** ' + '; '.join(x['p']).replace('*', '×') + '.'
            for q in x.get('at', []):
                if q[0] == 'quiz': s += f'\n\n**{q[1]}** {q[2][0]}. {q[3]}'
        t, tit, sec = pagina(s)
        p = f'guia/{l}-{i}'
        open(O + p.replace('/', '-') + '.html', 'w', encoding='utf-8').write(t); I.append({'p': p, 't': u['nome'], 's': sec, 'nosso': 1})
    novos.append({'g': nome, 'L': I})
# A página de instalação usa os mesmos passos da lição
import subprocess
INST = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import {LINGUAS} from './ui/dados/instala.js'; console.log(JSON.stringify(LINGUAS))"], cwd=A + '/..', capture_output=True, text=True, encoding='utf-8', check=True).stdout)
s = '# Instalar as linguagens\n\nO Python, o Git de treino e as páginas da Web funcionam sem instalar nada. As outras linguagens usam o compilador do seu computador. São todas gratuitas, e o programa só mostra o caminho: quem instala é você.\n\nDepois de instalar, feche e abra o Programaqui e use o botão Conferir instalação, na segunda lição de cada jornada.'
for k, x in INST.items():
    s += f'\n\n## {x["nome"]} {{{k}}}\n\nVocê instala: {x["pacote"]}. Tamanho: {x["tam"]}. Página oficial: {x["site"]}.'
    for c, n in (('w', 'No Windows'), ('wm', 'No Windows, sem comandos'), ('l', 'No Linux')):
        if c not in x: continue
        s += f'\n\n**{n}**'
        for i, y in enumerate(x[c], 1):
            y = [y] if isinstance(y, str) else y
            s += f'\n\n{i}. {y[0]}' + (f'\n\n```\n{y[1]}\n```' if len(y) > 1 and y[1] else '') + (f'\n\n{y[2]}' if len(y) > 2 else '')
t, tit, sec = pagina(s)
open(O + 'guia-instalar.html', 'w', encoding='utf-8').write(t); novos[0]['L'].append({'p': 'guia/instalar', 't': tit, 's': sec, 'nosso': 1})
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
