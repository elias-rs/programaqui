#!/usr/bin/env python3
"""Confere as lições de Java, Kotlin, C#, Swift, Rust e Web e monta os arquivos que o programa lê.

Uso, na pasta do projeto:
    cargo build --release --example oficina -p programaqui-nucleo
    python3 licoes/linguas.py java kt cs swift rs web

Cada exemplo e cada solução são compilados e executados de verdade, com a linguagem instalada
neste computador. As de Web rodam em um Chromium (precisa do Playwright para Python).
"""
import concurrent.futures as cf, hashlib, json, os, pathlib, re, subprocess, sys, tempfile
import compila

AQUI = pathlib.Path(__file__).parent
UI = AQUI.parent / 'ui'
LINGUAS = {'java': 'java', 'kt': 'kotlin', 'cs': 'csharp', 'swift': 'swift', 'rs': 'rust', 'web': 'web'}
ARQ = {'java': 'Main.java', 'kt': 'Main.kt', 'cs': 'Programa.cs', 'swift': 'main.swift', 'rs': 'main.rs', 'web': 'programa.js'}
GUARDA = pathlib.Path(os.environ.get('GUARDA', tempfile.gettempdir() + '/programaqui-linguas.json'))
PERGUNTA = '''use std::io::{self, Write};

fn pergunta(texto: &str) -> String {
    print!("{texto}");
    io::stdout().flush().unwrap();
    let mut linha = String::new();
    io::stdin().read_line(&mut linha).unwrap();
    linha.trim().to_string()
}'''
# Exemplos que mostram uma ideia e não rodam sozinhos
SO_LER = re.compile(r'#\[test\]|await fetch|@media|setContent|WindowGroup|@Preview|#Preview')
PROPRIAS = {'java': ['java2'], 'cs': ['csharp2'], 'rs': ['rust2'], 'kt': ['kotlin2', 'telas_kt'], 'swift': ['swift2', 'telas_swift'], 'web': ['web3']}
MARCA = re.compile(r'^@(java|kt|cs|swift|rs|js|html|css)$')


def blocos(t):
    """Separa os trechos marcados com @java, @html... Sem marca, a chave é vazia."""
    o, k = {}, ''
    for ln in (t or '').split('\n'):
        m = MARCA.match(ln)
        if m:
            k = m[1]
            o[k] = []
        elif k or ln or o:
            o.setdefault(k, []).append(ln)
    return {a: '\n'.join(b).strip('\n') for a, b in o.items()}


def pega(t, l):
    b = blocos(t)
    return b.get('js' if l == 'web' else l, b.get(''))


def recua(t, n):
    return '\n'.join(' ' * n + x if x.strip() else '' for x in t.split('\n'))


def partes(c):
    a, m, b = c.partition('\n---\n')
    if not m:
        return '', c
    return a.strip('\n'), b.strip('\n')


IMPORTA = [
    (r'\b(List|Map|Set|ArrayList|HashMap|TreeMap|LinkedHashMap|HashSet|Scanner|Optional|Collections|Arrays|Comparator|Random|InputMismatchException|Deque|ArrayDeque|Locale)\b', 'java.util.*'),
    (r'\b(Collectors|Stream|IntStream)\b', 'java.util.stream.*'),
    (r'\b(Files|Path|Paths)\b', 'java.nio.file.*'),
    (r'\bIOException\b', 'java.io.*'),
]


def topo_e_metodos(d):
    """Em Java, tipos ficam fora da classe Main, e funções, dentro dela."""
    tipos, met = [], []
    for b in re.split(r'\n\n(?=\S)', d) if d else []:
        (tipos if re.match(r'(?:(?:public|final|abstract|sealed) )*(class|record|enum|interface)\b', b) else met).append(b)
    return '\n\n'.join(tipos), '\n\n'.join(met)


TOPO_KT = '''import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.graphics.*
import androidx.compose.ui.text.font.*
import androidx.compose.ui.text.style.*
import androidx.compose.ui.unit.*'''


def tela(c):
    return '@Composable' in c or 'some View' in c


def embrulha(l, d, c, ref=None):
    """Monta o arquivo inteiro. `ref` é a solução, usada para o código inicial ter o mesmo começo."""
    r = ref or d + '\n' + c
    if l == 'kt' and tela(r):
        return '\n\n'.join(x for x in [TOPO_KT, c, 'fun main() = mostraTela { Tela() }\n'] if x)
    if l == 'swift' and tela(r):
        return '\n\n'.join(x for x in ['import SwiftUI', c, 'mostraTela(ContentView())\n'] if x)
    if l == 'java':
        tipos, met = topo_e_metodos(d)
        imp = '\n'.join(f'import {p};' for e, p in IMPORTA if re.search(e, r))
        lanca = ' throws Exception' if re.search(r'\bFiles\.|\bThread\b', c) else ''
        s = 'public class Main {\n' + (recua(met, 4) + '\n\n' if met else '')
        s += f'    public static void main(String[] args){lanca} {{\n' + (recua(c, 8) or '        ') + '\n    }\n}\n'
        return '\n\n'.join(x for x in [imp, tipos, s] if x)
    if l in ('kt', 'rs'):
        abre = 'fun main() {' if l == 'kt' else 'fn main() {'
        if l == 'rs':
            d = d.replace('@@pergunta', PERGUNTA)
            # As linhas use ficam no alto
            usa = [x for x in d.split('\n') if re.match(r'use ', x)]
            d = '\n'.join(x for x in d.split('\n') if not re.match(r'use ', x)).strip('\n')
            d = '\n\n'.join(x for x in ['\n'.join(dict.fromkeys(usa)), d] if x)
        return '\n\n'.join(x for x in [d, abre + '\n' + (recua(c, 4) or '    ') + '\n}\n'] if x)
    if l == 'cs':
        if not d:
            return c + '\n'
        B = re.split(r'\n\n(?=\S)', d)
        usa = [b for b in B if b.startswith('using ')]
        tipo = lambda b: re.match(r'(?:(?:public|abstract|static|sealed) )*(class|record|enum|interface|struct)\b', b)
        return '\n\n'.join(usa + [c] + [b for b in B if b not in usa and not tipo(b)] + [b for b in B if tipo(b)]) + '\n'
    return '\n\n'.join(x for x in [d, c] if x) + '\n'


def inicial(l, d, c):
    """O código com que a pessoa começa: só a moldura, com um lugar vazio para cada parte."""
    if tela(c):
        return embrulha(l, '', '\0', c).replace('\0', '')
    if l == 'java':
        s = embrulha(l, '', '', d + '\n' + c)
        if re.search(r'\bFiles\.|\bThread\b', c):
            s = s.replace('(String[] args) {', '(String[] args) throws Exception {')
        tipos, met = topo_e_metodos(d)
        if met:
            s = s.replace('Main {\n', 'Main {\n    \n\n')
        if tipos:
            s = s.replace('public class Main', '\n\npublic class Main')
        return s
    if l in ('kt', 'rs'):
        d2 = d.replace('@@pergunta', '').strip('\n')
        # Com a função pergunta, as linhas use já vêm escritas, porque ficam no alto do arquivo
        usa = '\n'.join(x for x in d.split('\n') if x.startswith('use ')) if '@@pergunta' in d else ''
        if usa:
            d2 = '\n'.join(x for x in d2.split('\n') if not x.startswith('use ')).strip('\n')
        s = embrulha(l, usa + '\n\n@@pergunta' if usa else '@@pergunta' if '@@pergunta' in d else '', '')
        if d2:
            s = re.sub(r'(?m)^(fun|fn) main', r'\n\n\1 main', s)
        return s
    return ''


class Oficina:
    def __init__(s, l):
        s.d = pathlib.Path(os.environ.get('OFICINA', tempfile.gettempdir())) / ('of-' + l)
        s.p = subprocess.Popen([AQUI.parent / 'target/release/examples/oficina', s.d], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, encoding='utf-8')

    def pede(s, **k):
        s.p.stdin.write(json.dumps(k) + '\n')
        s.p.stdin.flush()
        r = json.loads(s.p.stdout.readline())
        if 'Err' in r:
            raise SystemExit('Oficina: ' + r['Err'])
        return r['Ok']


VISTO = json.loads(GUARDA.read_text()) if GUARDA.exists() else {}
NOVOS = {}


def roda(of, l, cod, casos, extras=()):
    """Compila uma vez e executa cada caso. Devolve (erro de compilação, [saídas])."""
    chave = lambda c: hashlib.sha1(json.dumps([l, cod, c, list(extras)]).encode()).hexdigest()
    k, K = chave(casos), [chave([c]) for c in casos]
    if k not in VISTO and all(x in VISTO for x in K):
        R = [VISTO[x] for x in K]
        VISTO[k] = R[0] if R[0][0] else [None, [r[1][0] for r in R]]
    if k in VISTO:
        NOVOS[k] = VISTO[k]
        return VISTO[k]
    c = of.pede(cmd='compila', ling=l, cod=cod, extras=list(extras))
    r = [c['erro'] + c['saida'] or 'erro', []] if not c['ok'] else [None, [of.pede(cmd='executa', ling=l, entradas=e) for e in casos]]
    NOVOS[k] = r
    return r


def eco(s, ent):
    """Na tela, a resposta da pessoa aparece depois da pergunta."""
    for e in ent:
        s = s.replace('? ', '?\u00a0' + e + '\n', 1)
    return s.replace('\u00a0', ' ')


def pecas(s, P):
    i = 0
    for p in P:
        j = s.find(p, i)
        if j < 0:
            return p
        i = j + len(p)
    return None


def telas(s):
    """As telas que o programa descreveu, uma no começo e uma depois de cada ação."""
    return [json.loads(x[5:]) for x in s.split('\n') if x.startswith('\1TELA')]


def comum(l, cod):
    """Uma lição comum é escrita uma vez e traduzida. Devolve as versões possíveis, com --- entre as partes."""
    import traduz
    r = traduz.traduz(cod, 'js' if l == 'web' else l)
    lim = {'java': 80, 'kt': 84, 'rs': 84}.get(l, 88)
    dob = lambda t: '\n'.join(y for x in t.split('\n') for y in traduz.dobra(x, l, lim))
    return [(dob(d) + '\n---\n' if d else '') + dob(b) for d, b in (r if l == 'rs' else [r])]


def escolhe(of, l, V, casos):
    """Em Rust pode haver mais de uma versão: vale a primeira que compila."""
    for v in V[:-1]:
        if not roda(of, l, embrulha(l, *partes(v)), casos)[0]:
            return v
    return V[-1]


def cena(of, l, c, ent, E, i, larga=72, alta=21):
    L = c.split('\n')
    if all(x.startswith('- ') for x in L):
        return ['passos', [x[2:] for x in L]]
    if any(len(x) > larga for x in L):
        E('aula', i, 'linha longa', max(map(len, L)))
    if len(L) > alta:
        E('aula', i, 'exemplo longo', len(L))
    d, b = partes(c)
    so = [x for x in L if x != '---']
    if '' == L[0]:
        E('aula', i, 'começa vazia')
    mostra = '\n'.join(so) if not d else d + '\n\n' + b
    if SO_LER.search(c):
        return ['prog', mostra.split('\n'), []]
    if tela(c):
        err, S = roda(of, l, embrulha(l, d, b), [ent or []])
        if err or not S[0]['ok'] or '\1SEM' in S[0]['saida']:
            E('aula', i, 'tela:', (err or S[0]['erro'] or S[0]['saida'])[:700])
            return ['prog', so, []]
        return ['tela', mostra.split('\n'), telas(S[0]['saida']), ent or [], l]
    if l == 'node' or l != 'web':
        err, S = roda(of, l, embrulha(l, d, b), [ent or []])
        if err:
            E('aula', i, 'não compila:', err[:700])
            return ['prog', so, []]
        if not S[0]['ok']:
            E('aula', i, 'falhou:', S[0]['erro'][:400])
        return ['prog', mostra.split('\n'), eco(S[0]['saida'], ent or []).rstrip().split('\n')]
    return ['prog', mostra.split('\n'), None, ent or []]  # a Web é conferida no navegador


def lingua(l):
    of = Oficina(l) if l != 'web' else None
    ruins, U = [], []
    tr = compila.le(AQUI / 'tronco.txt')
    pro = compila.le(AQUI / (LINGUAS[l] + '.txt'))
    py = [u for i in range(1, 6) for u in compila.le(AQUI / f'comum{i}.txt')]
    # A ordem importa: o número da lição é o nome do arquivo de voz e a chave do progresso guardado
    todas = ([pro[0]] + tr + pro[1:] if l != 'web' else pro + tr + compila.le(AQUI / 'web2.txt')) + py
    todas += [u for f in PROPRIAS[l] for u in compila.le(AQUI / (f + '.txt'))]
    q = 0
    for u in todas:
        nu = {'nome': u['nome'], 'L': []}
        dsl = any(u is z for z in py)
        geral = dsl or any(u is z for z in tr)
        for x in u['L']:
            E = lambda *a: ruins.append(f"[{l}: {x['t']}] " + ' '.join(map(str, a)))
            y = {'t': x['t'], 'o': x['o']}
            if dsl and l != 'rs':
                # O nome da função no enunciado segue o jeito de escrever da linguagem
                import traduz
                for k in ('p', 'd'):
                    f = lambda t: re.sub(r'\b[a-z]+(?:_[a-z]+)+\b', lambda m: traduz.camelo(m[0]), t)
                    if k in x:
                        x[k] = f(x[k]) if isinstance(x[k], str) else [f(t) for t in x[k]]
            if geral:
                q += 1
                y['voz'] = f't{q:02}'
            no = x.get('node')
            ll = 'node' if no else l
            if any(len(a[0]) > 260 for a in x['aula']):
                E('fala longa')
            y['aula'] = []
            if dsl:
                # Escrita uma vez, traduzida para cada linguagem
                try:
                    x['aula'] = [[a[0], a[1] if a[1].startswith('- ') else escolhe(of, l, comum(l, a[1]), [a[2] if len(a) > 2 else []]), *a[2:]] for a in x['aula']]
                    if 'm' in x:
                        x['m'] = escolhe(of, l, comum(l, x['m']), [e for e, _ in x['ex']] if x.get('ex') else [[]])
                    if x.get('ini'):
                        x['ini'] = comum(l, x['ini'])[-1]
                except Exception as e:
                    E('tradução:', type(e).__name__, e)
                    continue
            for i, a in enumerate(x['aula'], 1):
                b = blocos(a[1])
                if 'html' in b or 'css' in b:
                    pag = {k: b[k] for k in ('html', 'css', 'js') if b.get(k)}
                    if any(len(z) > 72 for t in pag.values() for z in t.split('\n')) or sum(t.count('\n') + 1 for t in pag.values()) > 22:
                        E('aula', i, 'não cabe', sum(t.count('\n') + 1 for t in pag.values()))
                    y['aula'].append([a[0], ['prog', pag['css'].split('\n'), []] if SO_LER.search(a[1]) else ['pagina', pag]])
                    continue
                c = pega(a[1], l)
                if not c:
                    E('aula', i, 'sem código para esta linguagem')
                    continue
                y['aula'].append([a[0], cena(of if not no else Oficina('node'), ll, c, a[2] if len(a) > 2 else None, E, i, *((88, 34) if dsl else (76, 26) if tela(c) else ()))])
            if x.get('instala'):
                y['tipo'] = 'instala'
            elif 'm' not in x:
                y |= {'tipo': 'logica', 'at': x['at']}
                if not x['at']:
                    E('sem prática')
            else:
                y |= {'p': x['p'], 'd': x['d'], 'livre': x['livre']}
                usa = x.get('usa')
                M, I = blocos(x['m']), blocos(x['ini']) if x.get('ini') else {}
                if l == 'web' and not no and ('html' in M or 'css' in M):
                    y |= {'tipo': 'pagina', 'm': {k: v + '\n' for k, v in M.items() if v}, 'ini': {k: I.get(k, '') + ('\n' if I.get(k) else '') for k in M}, 'acoes': x.get('acoes'), 'ver': x.get('ver')}
                    if usa and [z for z in usa if z not in ''.join(M.values())]:
                        E('a solução não usa', usa)
                else:
                    c = pega(x['m'], l)
                    if not c:
                        E('sem solução para esta linguagem')
                        continue
                    d, b = partes(c)
                    y |= {'tipo': 'programa', 'arq': 'programa.mjs' if no else ARQ[l], 'm': embrulha(ll, d, b), 'arquivos': x.get('arquivos')}
                    if no:
                        y['node'] = True
                    i = pega(x['ini'], l) if x.get('ini') else None
                    y['ini'] = embrulha(ll, *partes(i), c) if i else inicial(ll, d, b)
                    if usa:
                        y['usa'] = [z for z in usa if z in c]
                    ex = x.get('ex')
                    if tela(c):
                        ac = x.get('acoes') or []
                        err, S = roda(of, l, y['m'], [ac])
                        if err or not S[0]['ok'] or '\1SEM' in S[0]['saida']:
                            E('a tela da solução:', (err or S[0]['erro'] or S[0]['saida'])[:900])
                            continue
                        y |= {'telas': telas(S[0]['saida']), 'acoes': ac, 'ver': x.get('ver')}
                        if len(y['telas']) != len(ac) + 1:
                            E('telas', len(y['telas']), 'ações', len(ac))
                        err, S2 = roda(of, l, y['ini'], [ac])
                        if not err and telas(S2[0]['saida']) == y['telas']:
                            E('o código inicial já passa')
                    elif l != 'web' or no:
                        o2 = Oficina('node') if no else of
                        ext = [[k, v] for k, v in (x.get('arquivos') or {}).items()]
                        err, S = roda(o2, ll, y['m'], [e for e, _ in ex] if ex else [[]], ext)
                        if err:
                            E('a solução não compila:', err[:900])
                        for n, s in enumerate(S):
                            if not s['ok']:
                                E('a solução falha:', s['erro'][:400])
                            if ex and pecas(s['saida'], ex[n][1]):
                                E('caso', ex[n][0], 'não mostra', pecas(s['saida'], ex[n][1]), '|', s['saida'][:300])
                        if S and not ex:
                            y['sai'] = S[0]['saida'].rstrip()
                            if not y['sai']:
                                E('a solução não mostra nada')
                        err, S2 = roda(o2, ll, y['ini'], [e for e, _ in ex] if ex else [[]], ext)
                        if i is None and err and l != 'cs':
                            E('a moldura não compila:', err[:500])
                        if not err and all(s['ok'] for s in S2) and (all(not pecas(s['saida'], e[1]) for s, e in zip(S2, ex)) if ex else S2[0]['saida'].rstrip() == y.get('sai')) and all(z in y['ini'] for z in y.get('usa') or []):
                            E('o código inicial já passa')
                    if ex:
                        y['ex'] = ex
                    if any(len(z) > 104 for z in y['m'].split('\n')):
                        E('linha longa na solução')
            nu['L'].append({k: v for k, v in y.items() if v or k == 'ini'})
        U.append(nu)
        print(l, u['nome'], 'pronta', flush=True)
    return l, U, ruins


def grava(l, U):
    for i, u in enumerate(U, 1):
        for k, x in enumerate(u['L'], 1):
            x['doc'] = f'guia/instalar#{"node" if l == "web" else l}' if x.get('tipo') == 'instala' else f'guia/{l}-{i}#l{k}'
            for a in x['aula']:
                if a[1][0] == 'prog':
                    a[1] = a[1][:3] + ['css' if '@media' in ''.join(a[1][1]) else 'js' if l == 'web' else l]
    (UI / 'dados' / f'{l}.js').write_text(f'// Gerado de licoes/ por linguas.py: mude o texto lá, e não aqui\nexport default {json.dumps(U, ensure_ascii=False)};\n', encoding='utf-8')


if __name__ == '__main__':
    quais = sys.argv[1:] or list(LINGUAS)
    total = 0
    with cf.ThreadPoolExecutor() as ex:
        for l, U, R in ex.map(lingua, quais):
            if l == 'web':
                import paginas
                R += paginas.confere(U)
            grava(l, U)
            total += len(R)
            print(l, sum(len(u['L']) for u in U), 'lições,', len(R), 'problemas')
            print('\n'.join(R))
    GUARDA.write_text(json.dumps(VISTO | NOVOS))
    sys.exit(bool(total))
