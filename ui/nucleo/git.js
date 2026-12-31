// Um Git de treino: terminal, pastas, versões e um GitHub de mentira, tudo na memória.
// As mensagens seguem a tradução do Git em português.
const corta = s => s.replace(/\n$/, '').split('\n');
const resumo = s => {
  let a = 2166136261,
    b = 5381;
  for (let i = 0; i < s.length; i++) ((a = Math.imul(a ^ s.charCodeAt(i), 16777619)), (b = Math.imul(b, 33) ^ s.charCodeAt(i)));
  return ((a >>> 0).toString(16) + (b >>> 0).toString(16)).padEnd(10, '0').slice(0, 10);
};
const igual = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());
export class Falha extends Error {}
const erro = (...t) => {
  throw new Falha(t.join('\n'));
};
// Compara duas listas de linhas: devolve [' ' | '-' | '+', linha]
export function compara(a, b) {
  const n = a.length,
    m = b.length,
    T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = a[i] === b[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const r = [];
  let i = 0,
    j = 0;
  while (i < n || j < m)
    if (i < n && j < m && a[i] === b[j]) r.push([' ', a[i++]]), j++;
    else if (i < n && (j >= m || T[i + 1][j] >= T[i][j + 1])) r.push(['-', a[i++]]);
    else r.push(['+', b[j++]]);
  return r;
}
// Junta duas mudanças feitas a partir do mesmo texto
function junta(base, meu, deles, nome) {
  if (meu === deles || deles === base) return { t: meu };
  if (meu === base) return { t: deles };
  const mapa = (a, b) => {
    const r = [];
    let k = 0,
      novos = [];
    const M = [];
    for (const [s, l] of compara(a, b))
      if (s === '+') novos.push(l);
      else (M[k] = { antes: novos, fica: s === ' ' }), (novos = []), k++;
    M[k] = { antes: novos, fica: true };
    return M;
  };
  const B = base ? corta(base) : [],
    A = mapa(B, meu ? corta(meu) : []),
    D = mapa(B, deles ? corta(deles) : []),
    r = [];
  let conflito = false,
    i = 0;
  while (i <= B.length) {
    // um trecho mudado vai até a próxima linha que ficou igual dos dois lados
    const mudou = q => q.antes.length || !q.fica;
    if (!mudou(A[i]) && !mudou(D[i])) {
      if (i < B.length) r.push(B[i]);
      i++;
      continue;
    }
    const a = [],
      d = [],
      o = [];
    do {
      a.push(...A[i].antes);
      d.push(...D[i].antes);
      if (i < B.length && A[i].fica && D[i].fica) break;
      if (i < B.length) (A[i].fica && a.push(B[i]), D[i].fica && d.push(B[i]), o.push(B[i]));
      i++;
    } while (i <= B.length);
    const j = x => x.join('\n');
    if (j(a) === j(d) || j(d) === j(o)) r.push(...a);
    else if (j(a) === j(o)) r.push(...d);
    else (conflito = true), r.push('<<<<<<< HEAD', ...a, '=======', ...d, '>>>>>>> ' + nome);
    if (i < B.length) r.push(B[i]);
    i++;
  }
  return { t: r.length ? r.join('\n') + '\n' : '', conflito };
}
export function separa(s) {
  const r = [];
  let q = '',
    at = '',
    tem = false;
  for (const c of s)
    if (q) c === q ? (q = '') : (at += c);
    else if (c === '"' || c === "'") (q = c), (tem = true);
    else if (/\s/.test(c)) (at || tem) && r.push(at), (at = ''), (tem = false);
    else if (c === '>' && !tem) {
      if (at && at !== '>') r.push(at), (at = '');
      at += '>';
      if (at === '>>') r.push(at), (at = '');
    } else {
      if (at === '>') r.push(at), (at = '');
      at += c;
    }
  if (q) erro('As aspas não foram fechadas.');
  if (at || tem) r.push(at);
  return r;
}
const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'];
export class Terminal {
  constructor() {
    this.pastas = { '~': { arq: {}, repo: null } };
    this.aqui = '~';
    this.obj = {};
    this.conf = {};
    this.hub = {};
    this.n = 0;
    this.feitos = [];
  }
  get p() {
    return this.pastas[this.aqui];
  }
  get r() {
    return this.p.repo || erro('fatal: esta pasta não é um repositório Git. Use git init para criar um.');
  }
  get nome() {
    return this.aqui === '~' ? '~' : '~/' + this.aqui;
  }
  ramo() {
    return this.p.repo ? this.p.repo.ramo || '(solto)' : '';
  }
  cabeca(r = this.r) {
    return r.ramo ? r.ramos[r.ramo] : r.solto;
  }
  arvore(id) {
    return id ? this.obj[id].arv : {};
  }
  // Executa uma linha. Devolve [[classe, texto], ...]
  faz(linha) {
    const S = (this.S = []);
    const l = linha.trim();
    if (!l) return S;
    try {
      for (const parte of l.split(/\s*&&\s*/)) {
        const a = separa(parte);
        this.feitos.push(a.join(' '));
        const f = this['c_' + a[0]];
        if (!f) erro(`${a[0]}: comando não encontrado. Digite ajuda para ver os comandos.`);
        f.call(this, a.slice(1), parte);
      }
    } catch (e) {
      if (!(e instanceof Falha)) throw e;
      e.message.split('\n').forEach(t => S.push(['e', t]));
      this.falhou = true;
    }
    return S;
  }
  diz(t, c = '') {
    String(t).split('\n').forEach(x => this.S.push([c, x]));
  }
  // ===== Pastas e arquivos
  c_ajuda() {
    this.diz('Pastas: ls, cd, mkdir, pwd\nArquivos: cat, touch, echo "texto" > arquivo, rm, mv, cp\nGit: init, status, add, commit, log, diff, restore, reset, revert, switch, branch, merge, stash, tag, remote, push, pull, clone\nLimpar a tela: clear');
  }
  c_help() {
    this.c_ajuda();
  }
  c_clear() {
    this.S.push(['limpa', '']);
  }
  c_pwd() {
    this.diz('/home/voce' + (this.aqui === '~' ? '' : '/' + this.aqui));
  }
  c_ls(a) {
    const v = a.some(x => /^-\w*a/.test(x)),
      n = new Set(Object.keys(this.p.arq).map(x => x.split('/')[0] + (x.includes('/') ? '/' : '')));
    if (this.aqui === '~') Object.keys(this.pastas).filter(x => x !== '~').forEach(x => n.add(x + '/'));
    if (v && this.p.repo) n.add('.git/');
    const L = [...n].filter(x => v || x[0] !== '.').sort();
    if (L.length) this.diz(L.join('  '));
  }
  c_cd(a) {
    const d = (a[0] || '~').replace(/\/$/, '').replace(/^~\/(?=.)/, '');
    if (d === '~' || d === '..') return void (this.aqui = '~');
    if (d === '.') return;
    if (!this.pastas[d] || (this.aqui !== '~' && !a[0].startsWith('~'))) erro(`cd: a pasta ${a[0]} não existe aqui`);
    this.aqui = d;
  }
  c_mkdir(a) {
    if (!a[0]) erro('mkdir: diga o nome da pasta');
    if (this.aqui !== '~') return;
    if (this.pastas[a[0]]) erro(`mkdir: a pasta ${a[0]} já existe`);
    this.pastas[a[0]] = { arq: {}, repo: null };
  }
  c_touch(a) {
    if (!a[0]) erro('touch: diga o nome do arquivo');
    a.forEach(x => (this.p.arq[x] ??= ''));
  }
  c_cat(a) {
    if (!a[0]) erro('cat: diga o nome do arquivo');
    a.forEach(x => (this.p.arq[x] === undefined ? erro(`cat: ${x}: arquivo não encontrado`) : this.p.arq[x] && this.diz(this.p.arq[x].replace(/\n$/, ''))));
  }
  c_echo(a) {
    const i = a.findIndex(x => x === '>' || x === '>>');
    if (i < 0) return this.diz(a.join(' '));
    const f = a[i + 1] || erro('echo: diga o nome do arquivo depois do sinal >'),
      t = a.slice(0, i).join(' ') + '\n';
    this.p.arq[f] = (a[i] === '>>' ? this.p.arq[f] || '' : '') + t;
  }
  c_rm(a) {
    const f = a.filter(x => x[0] !== '-'),
      r = a.some(x => /^-\w*r/.test(x));
    if (!f.length) erro('rm: diga o nome do arquivo');
    f.forEach(x => {
      x = x.replace(/\/$/, '');
      if (this.p.arq[x] !== undefined) return void delete this.p.arq[x];
      const d = Object.keys(this.p.arq).filter(y => y.startsWith(x + '/'));
      if (r && d.length) return d.forEach(y => delete this.p.arq[y]);
      if (r && this.aqui === '~' && x !== '~' && this.pastas[x]) return void delete this.pastas[x];
      erro(`rm: ${x}: arquivo não encontrado`);
    });
  }
  c_mv([a, b]) {
    if (!b) erro('mv: diga o nome antigo e o novo');
    if (this.p.arq[a] === undefined) erro(`mv: ${a}: arquivo não encontrado`);
    this.p.arq[b] = this.p.arq[a];
    delete this.p.arq[a];
  }
  c_cp([a, b]) {
    if (!b) erro('cp: diga o arquivo e a cópia');
    if (this.p.arq[a] === undefined) erro(`cp: ${a}: arquivo não encontrado`);
    this.p.arq[b] = this.p.arq[a];
  }
  // ===== Preparo das lições, não aparece na ajuda
  'c_%escreve'(a, bruto) {
    const m = bruto.match(/^%escreve (\S+) ([\s\S]*)$/);
    this.p.arq[m[1]] = m[2].replace(/\\n/g, '\n') + '\n';
  }
  'c_%novo'() {
    this.conf = {};
  }
  'c_%github'([n]) {
    this.hub[this.url(n)] = { ramos: {}, tags: {} };
  }
  'c_%colega'([n, arq, texto, msg]) {
    const h = this.hub[this.url(n)],
      pai = h.ramos.main;
    h.ramos.main = this.guarda({ ...this.arvore(pai), [arq]: texto.replace(/\\n/g, '\n') + '\n' }, msg, pai ? [pai] : [], 'Bia');
  }
  url(n) {
    return /^https?:|^git@/.test(n) ? n.replace(/^git@github\.com:/, 'https://github.com/').replace(/\.git$/, '') : 'https://github.com/' + n;
  }
  guarda(arv, msg, pais, autor) {
    const k = this.n++,
      id = resumo(JSON.stringify(arv) + msg + pais + k);
    this.obj[id] = { id, arv: { ...arv }, msg, pais, k, autor: autor || this.conf['user.name'], email: autor ? 'bia@escola.br' : this.conf['user.email'], data: `${DIAS[Math.floor(k / 9) % 5]} ${4 + Math.floor(k / 9)} jan ${String(9 + (k % 9)).padStart(2, '0')}:${String((k * 17) % 60).padStart(2, '0')} 2027` };
    return id;
  }
  // ===== Git
  c_git(a) {
    const c = a[0];
    if (!c) return this.c_ajuda();
    if (c === '--version' || c === '-v' || c === 'version') return this.diz('git version 2.47.1');
    const f = this['g_' + c];
    if (!f) {
      const V = ['init', 'status', 'add', 'commit', 'log', 'diff', 'restore', 'reset', 'revert', 'switch', 'checkout', 'branch', 'merge', 'stash', 'tag', 'remote', 'push', 'pull', 'fetch', 'clone', 'config', 'show', 'rm', 'mv'],
        perto = V.find(v => [...v].sort().join('') === [...c].sort().join('') || (v.startsWith(c.slice(0, 3)) && Math.abs(v.length - c.length) < 3));
      erro(`git: "${c}" não é um comando do Git.` + (perto ? `\nVocê quis dizer: git ${perto}` : ''));
    }
    f.call(this, a.slice(1));
  }
  g_help() {
    this.c_ajuda();
  }
  g_init(a) {
    const b = a.indexOf('-b'),
      ramo = b >= 0 ? a[b + 1] : this.conf['init.defaultbranch'] || 'main',
      nome = a.find((x, i) => x[0] !== '-' && i !== b + 1);
    let p = this.p;
    if (nome && nome !== '.') p = this.pastas[nome] ??= { arq: {}, repo: null };
    const onde = '/home/voce/' + (nome && nome !== '.' ? nome : this.aqui === '~' ? '' : this.aqui + '/') + '.git/';
    if (p.repo) return this.diz('Repositório Git existente reinicializado em ' + onde);
    p.repo = { ramos: {}, ramo, solto: null, idx: {}, tags: {}, stash: [], remotos: {}, rastro: {}, segue: {}, merge: null };
    this.diz('Repositório vazio Git inicializado em ' + onde);
  }
  g_config(a) {
    const g = a.filter(x => x !== '--global' && x !== '--local');
    if (g[0] === '--list' || g[0] === '-l') return Object.entries(this.conf).forEach(([k, v]) => this.diz(k + '=' + v));
    if (!g[0]) erro('uso: git config --global user.name "Seu nome"');
    const k = g[0].toLowerCase();
    if (g[1] === undefined) return this.conf[k] && this.diz(this.conf[k]);
    if (g.length > 2) erro('erro: ponha o valor entre aspas, porque ele tem espaços');
    if (k === 'user.email' && !/^\S+@\S+$/.test(g[1])) erro('erro: isso não parece um e-mail');
    this.conf[k] = g[1];
  }
  ignorado(f) {
    return corta(this.p.arq['.gitignore'] || '').some(x => {
      x = x.trim();
      if (!x || x[0] === '#') return false;
      if (x.endsWith('/')) return f.startsWith(x) || f.includes('/' + x);
      const re = new RegExp('(^|/)' + x.replace(/^\//, '').replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*') + '($|/)');
      return re.test(f);
    });
  }
  situacao() {
    const r = this.r,
      H = this.arvore(this.cabeca()),
      I = r.idx,
      W = this.p.arq,
      prep = [],
      mud = [],
      novos = [],
      conf = r.merge ? [...r.merge.conflitos] : [];
    for (const f of new Set([...Object.keys(H), ...Object.keys(I)]))
      if (!conf.includes(f)) {
        if (I[f] === undefined) prep.push(['removido', f]);
        else if (H[f] === undefined) prep.push(['novo arquivo', f]);
        else if (H[f] !== I[f]) prep.push(['modificado', f]);
      }
    for (const f of Object.keys(I))
      if (!conf.includes(f)) {
        if (W[f] === undefined) mud.push(['removido', f]);
        else if (W[f] !== I[f]) mud.push(['modificado', f]);
      }
    for (const f of Object.keys(W)) if (I[f] === undefined && !conf.includes(f) && !this.ignorado(f)) novos.push(f);
    const o = (a, b) => ((a[1] || a) < (b[1] || b) ? -1 : 1);
    return { prep: prep.sort(o), mud: mud.sort(o), novos: novos.sort(), conf };
  }
  g_status(a) {
    const r = this.r,
      s = this.situacao(),
      id = this.cabeca();
    if (a.includes('-s') || a.includes('--short')) {
      const L = {},
        c = { removido: 'D', modificado: 'M', 'novo arquivo': 'A' };
      s.prep.forEach(([k, f]) => (L[f] = [c[k], ' ']));
      s.mud.forEach(([k, f]) => ((L[f] ??= [' ', ' '])[1] = c[k]));
      s.conf.forEach(f => (L[f] = ['U', 'U']));
      s.novos.forEach(f => (L[f] = ['?', '?']));
      return Object.keys(L).sort().forEach(f => this.diz(L[f].join('') + ' ' + f, L[f][1] === ' ' ? 'v' : 'r'));
    }
    this.diz(r.ramo ? 'No ramo ' + r.ramo : 'HEAD desanexada em ' + r.solto.slice(0, 7));
    const seg = r.ramo && r.segue[r.ramo];
    if (seg && r.rastro[seg]) {
      const f = this.soEm(id, r.rastro[seg]).length,
        t = this.soEm(r.rastro[seg], id).length;
      this.diz(f && t ? `Seu ramo e '${seg}' divergiram: ${f} commit seu e ${t} de lá.` : f ? `Seu ramo está à frente de '${seg}' por ${f} commit${f > 1 ? 's' : ''}.\n  (use "git push" para publicar)` : t ? `Seu ramo está atrás de '${seg}' por ${t} commit${t > 1 ? 's' : ''}.\n  (use "git pull" para atualizar)` : `Seu ramo está atualizado com '${seg}'.`);
    }
    if (r.merge) this.diz(s.conf.length ? 'Você tem caminhos não mesclados.\n  (resolva os conflitos e use "git commit")\n  (use "git merge --abort" para desistir)' : 'Todos os conflitos foram resolvidos, mas a mesclagem não terminou.\n  (use "git commit" para concluir)');
    if (!id) this.diz('\nNenhum commit ainda');
    const parte = (t, d, L, c) => L.length && (this.diz('\n' + t), this.diz(`  (${d})`, 'f'), L.forEach(x => this.diz('\t' + (Array.isArray(x) ? (x[0] + ':').padEnd(14) + x[1] : x), c)));
    parte('Mudanças a serem submetidas:', id ? 'use "git restore --staged <arquivo>" para tirar da preparação' : 'use "git rm --cached <arquivo>" para tirar da preparação', s.prep, 'v');
    parte('Caminhos não mesclados:', 'use "git add <arquivo>" para marcar como resolvido', s.conf.map(f => ['dois lados', f]), 'r');
    parte('Mudanças não preparadas para o commit:', 'use "git add <arquivo>" para preparar', s.mud, 'r');
    parte('Arquivos não monitorados:', 'use "git add <arquivo>" para incluir no próximo commit', s.novos, 'r');
    if (!s.prep.length && !s.conf.length) this.diz(s.mud.length ? '\nnenhuma mudança preparada para o commit (use "git add")' : s.novos.length ? '\nnada preparado, mas há arquivos não monitorados (use "git add")' : id ? 'nada a submeter, pasta de trabalho limpa' : '\nnada a submeter (crie arquivos e use "git add")');
  }
  casa(alvos, L) {
    // nomes que combinam com arquivo, pasta ou *.txt
    const r = new Set();
    for (const a of alvos) {
      const b = a.replace(/^\.\//, '').replace(/\/$/, '');
      const re = new RegExp('^' + b.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '(/.*)?$');
      const q = b === '.' || b === '' ? L : L.filter(f => re.test(f));
      if (!q.length && b !== '.') erro(`fatal: o arquivo "${a}" não foi encontrado. Confira o nome com ls.`);
      q.forEach(f => r.add(f));
    }
    return [...r];
  }
  g_add(a) {
    const r = this.r,
      W = this.p.arq;
    if (!a.length) erro('Nada foi indicado. Use git add <arquivo> ou git add .');
    const tudo = a.some(x => ['-A', '--all', '-u'].includes(x)),
      alvos = tudo ? ['.'] : a.filter(x => x[0] !== '-'),
      direto = alvos.filter(x => W[x] !== undefined && this.ignorado(x) && r.idx[x] === undefined);
    if (direto.length && !a.includes('-f')) erro(`O arquivo ${direto[0]} está no .gitignore e não foi preparado.\nSe tiver certeza, use -f.`);
    for (const f of this.casa(alvos, [...new Set([...Object.keys(W), ...Object.keys(r.idx)])])) {
      if (W[f] === undefined) delete r.idx[f];
      else if (r.idx[f] !== undefined || !this.ignorado(f) || a.includes('-f')) r.idx[f] = W[f];
      if (r.merge) r.merge.conflitos.delete(f);
    }
  }
  g_commit(a) {
    const r = this.r;
    let msg,
      am = false,
      emenda = false;
    for (let i = 0; i < a.length; i++) {
      const x = a[i];
      if (x === '--amend') emenda = true;
      else if (x === '--no-edit') continue;
      else if (x === '-a' || x === '--all') am = true;
      else if (x === '-m' || x === '-am' || x === '--message') {
        if (x === '-am') am = true;
        msg = a[++i];
        if (msg === undefined) erro('erro: faltou a mensagem depois do -m, entre aspas');
      } else erro(`erro: não entendi "${x}". Ponha a mensagem inteira entre aspas.`);
    }
    if (!this.conf['user.name'] || !this.conf['user.email']) erro('Identidade desconhecida. Diga quem você é:', '', '  git config --global user.name "Seu nome"', '  git config --global user.email "voce@exemplo.com"');
    if (am) Object.keys(r.idx).forEach(f => (this.p.arq[f] === undefined ? delete r.idx[f] : (r.idx[f] = this.p.arq[f]), r.merge && r.merge.conflitos.delete(f)));
    if (r.merge && r.merge.conflitos.size) erro('erro: ainda há conflitos. Resolva, use git add e tente de novo.');
    const id = this.cabeca(),
      ant = id && this.obj[id];
    if (emenda && !ant) erro('fatal: ainda não há commit para corrigir');
    msg ??= emenda ? ant.msg : r.merge ? r.merge.msg : undefined;
    if (msg === undefined) erro('Faltou a mensagem. Use: git commit -m "o que mudou"');
    if (!msg.trim()) erro('Commit cancelado: a mensagem está vazia.');
    if (!emenda && !r.merge && igual(r.idx, this.arvore(id))) {
      this.g_status([]);
      this.falhou = true;
      return;
    }
    const base = emenda ? this.arvore(ant.pais[0]) : this.arvore(id),
      novo = this.guarda(r.idx, msg, emenda ? ant.pais : r.merge ? [id, r.merge.id] : id ? [id] : []);
    r.ramo ? (r.ramos[r.ramo] = novo) : (r.solto = novo);
    r.merge = null;
    this.diz(`[${r.ramo || 'HEAD desanexada'}${!id ? ' (commit raiz)' : ''} ${novo.slice(0, 7)}] ${msg.split('\n')[0]}`);
    this.contas(base, r.idx);
  }
  contas(A, B) {
    let mais = 0,
      menos = 0,
      arq = 0;
    const x = [];
    for (const f of new Set([...Object.keys(A), ...Object.keys(B)].sort())) {
      if (A[f] === B[f]) continue;
      arq++;
      compara(A[f] ? corta(A[f]) : [], B[f] ? corta(B[f]) : []).forEach(([s]) => (s === '+' ? mais++ : s === '-' && menos++));
      if (A[f] === undefined) x.push(' criado ' + f);
      if (B[f] === undefined) x.push(' apagado ' + f);
    }
    this.diz(` ${arq} arquivo${arq === 1 ? '' : 's'} alterado${arq === 1 ? '' : 's'}` + (mais ? `, ${mais} linha${mais > 1 ? 's' : ''} a mais (+)` : '') + (menos ? `, ${menos} linha${menos > 1 ? 's' : ''} a menos (-)` : ''));
    x.forEach(t => this.diz(t));
  }
  pais(id) {
    // todos os antepassados, do mais novo para o mais velho
    const v = new Set(),
      f = id ? [id] : [];
    while (f.length) {
      const x = f.pop();
      if (!v.has(x)) v.add(x), f.push(...this.obj[x].pais);
    }
    return [...v].sort((a, b) => this.obj[b].k - this.obj[a].k);
  }
  soEm(a, b) {
    const v = new Set(this.pais(b));
    return this.pais(a).filter(x => !v.has(x));
  }
  comum(a, b) {
    const v = new Set(this.pais(b));
    return this.pais(a).find(x => v.has(x));
  }
  acha(s) {
    const r = this.r,
      m = s.match(/^(.*?)((?:~\d*|\^)*)$/),
      n = m[1];
    let id = n === 'HEAD' || n === '@' ? this.cabeca() : r.ramos[n] || r.rastro[n] || r.tags[n];
    if (!id && /^[0-9a-f]{4,10}$/.test(n)) id = Object.keys(this.obj).find(x => x.startsWith(n));
    if (!id) erro(`fatal: não conheço a versão "${s}". Veja os códigos com git log --oneline.`);
    for (const q of m[2].match(/~\d*|\^/g) || []) for (let i = q === '^' ? 1 : +(q.slice(1) || 1); i > 0; i--) id = this.obj[id].pais[0] || erro(`fatal: não existe versão antes dessa: "${s}"`);
    return id;
  }
  nomes(id) {
    const r = this.r,
      L = [];
    if (this.cabeca() === id) L.push(r.ramo ? 'HEAD -> ' + r.ramo : 'HEAD');
    Object.entries(r.tags).forEach(([k, v]) => v === id && L.push('tag: ' + k));
    Object.entries(r.rastro).forEach(([k, v]) => v === id && L.push(k));
    Object.entries(r.ramos).forEach(([k, v]) => v === id && k !== r.ramo && L.push(k));
    return L.length ? ` (${L.join(', ')})` : '';
  }
  g_log(a) {
    const r = this.r,
      um = a.includes('--oneline'),
      todos = a.includes('--all'),
      q = a.find(x => /^-n?\d+$/.test(x)),
      i = a.indexOf('-n'),
      max = q ? +q.replace(/\D/g, '') : i >= 0 ? +a[i + 1] : 99,
      alvo = a.filter((x, j) => x[0] !== '-' && j !== i + 1)[0];
    if (!this.cabeca() && !alvo) erro(`fatal: o ramo '${r.ramo}' ainda não tem nenhum commit`);
    let L;
    if (alvo && alvo.includes('..')) {
      const [x, y] = alvo.split('..');
      L = this.soEm(this.acha(y || 'HEAD'), this.acha(x || 'HEAD'));
    } else {
      const v = new Set();
      (todos ? [...Object.values(r.ramos), ...Object.values(r.rastro), this.cabeca()] : [this.acha(alvo || 'HEAD')]).filter(Boolean).forEach(x => this.pais(x).forEach(y => v.add(y)));
      L = [...v].sort((x, y) => this.obj[y].k - this.obj[x].k);
    }
    const g = a.includes('--graph'),
      vias = [];
    L.slice(0, max).forEach((id, n) => {
      const c = this.obj[id];
      let pre = '';
      if (g) {
        let v = vias.indexOf(id);
        if (v < 0) v = vias.push(id) - 1;
        pre = vias.map((_, j) => (j === v ? '*' : '|')).join(' ') + ' ';
        vias[v] = c.pais[0];
        if (c.pais[1] && !vias.includes(c.pais[1])) vias.push(c.pais[1]);
        for (let j = vias.length - 1; j >= 0; j--) if (!vias[j] || vias.indexOf(vias[j]) !== j) vias.splice(j, 1);
      }
      if (um || g) return this.diz(`${pre}${id.slice(0, 7)}${this.nomes(id)} ${c.msg.split('\n')[0]}`);
      if (n) this.diz('');
      this.diz(`commit ${id}${this.nomes(id)}`, 'a');
      if (c.pais[1]) this.diz('Merge: ' + c.pais.map(x => x.slice(0, 7)).join(' '));
      this.diz(`Autor: ${c.autor} <${c.email}>\nData:  ${c.data}\n`);
      c.msg.split('\n').forEach(t => this.diz('    ' + t));
    });
  }
  mostra(A, B, so) {
    for (const f of [...new Set([...Object.keys(A), ...Object.keys(B)])].sort()) {
      if (A[f] === B[f] || (so && !so.includes(f))) continue;
      this.diz(`diff --git a/${f} b/${f}`, 'n');
      if (A[f] === undefined) this.diz('arquivo novo', 'f');
      if (B[f] === undefined) this.diz('arquivo apagado', 'f');
      this.diz(`--- ${A[f] === undefined ? '/dev/null' : 'a/' + f}\n+++ ${B[f] === undefined ? '/dev/null' : 'b/' + f}`, 'n');
      const D = compara(A[f] ? corta(A[f]) : [], B[f] ? corta(B[f]) : []),
        perto = D.map((_, i) => D.slice(Math.max(0, i - 3), i + 4).some(x => x[0] !== ' '));
      let a = 1,
        b = 1;
      D.forEach(([s, t], i) => {
        if (perto[i]) {
          if (!perto[i - 1]) {
            let na = 0,
              nb = 0;
            for (let j = i; perto[j]; j++) (D[j][0] !== '+' && na++, D[j][0] !== '-' && nb++);
            this.diz(`@@ -${na ? a : a - 1},${na} +${nb ? b : b - 1},${nb} @@`, 'c');
          }
          this.diz(s + t, s === '+' ? 'v' : s === '-' ? 'r' : '');
        }
        if (s !== '+') a++;
        if (s !== '-') b++;
      });
    }
  }
  g_diff(a) {
    const r = this.r,
      I = r.idx,
      W = {};
    for (const f of Object.keys(I)) if (this.p.arq[f] !== undefined) W[f] = this.p.arq[f];
    const x = a.filter(y => y[0] !== '-'),
      arqs = x.filter(y => this.p.arq[y] !== undefined || I[y] !== undefined),
      v = x.filter(y => !arqs.includes(y)),
      so = arqs.length ? arqs : null;
    if (a.includes('--staged') || a.includes('--cached')) return this.mostra(this.arvore(this.cabeca()), I, so);
    if (v[0] && v[0].includes('..')) {
      const [p, q] = v[0].split(/\.{2,3}/);
      return this.mostra(this.arvore(this.acha(p || 'HEAD')), this.arvore(this.acha(q || 'HEAD')), so);
    }
    if (v[1]) return this.mostra(this.arvore(this.acha(v[0])), this.arvore(this.acha(v[1])), so);
    if (v[0]) return this.mostra(this.arvore(this.acha(v[0])), W, so);
    this.mostra(I, W, so);
  }
  g_show(a) {
    const id = this.acha(a.find(x => x[0] !== '-') || 'HEAD'),
      c = this.obj[id];
    this.diz(`commit ${id}${this.nomes(id)}`, 'a');
    this.diz(`Autor: ${c.autor} <${c.email}>\nData:  ${c.data}\n\n    ${c.msg}\n`);
    this.mostra(this.arvore(c.pais[0]), c.arv);
  }
  g_restore(a) {
    const r = this.r,
      st = a.includes('--staged') || a.includes('-S'),
      i = a.findIndex(x => x === '--source' || x === '-s'),
      m = a.find(x => x.startsWith('--source=')),
      de = m ? m.slice(9) : i >= 0 ? a[i + 1] : null,
      alvos = a.filter((x, j) => x[0] !== '-' && !(i >= 0 && j === i + 1)),
      F = de ? this.arvore(this.acha(de)) : st ? this.arvore(this.cabeca()) : r.idx;
    if (!alvos.length) erro('fatal: diga qual arquivo restaurar');
    for (const f of this.casa(alvos, [...new Set([...Object.keys(F), ...Object.keys(st ? r.idx : {})])])) {
      const D = st ? r.idx : this.p.arq;
      F[f] === undefined ? delete D[f] : (D[f] = F[f]);
    }
  }
  poe(id, forca) {
    // troca a pasta de trabalho para outra versão, sem perder mudanças que ainda não foram guardadas
    const r = this.r,
      H = this.arvore(this.cabeca()),
      N = this.arvore(id),
      W = this.p.arq;
    if (!forca) {
      const perde = [...new Set([...Object.keys(H), ...Object.keys(N)])].filter(f => H[f] !== N[f] && (W[f] !== H[f] || r.idx[f] !== H[f]) && W[f] !== N[f]);
      if (perde.length) erro('erro: suas mudanças nestes arquivos seriam perdidas:', ...perde.map(f => '\t' + f), 'Faça um commit ou guarde com git stash antes de trocar.');
    }
    for (const f of new Set([...Object.keys(H), ...Object.keys(N), ...(forca ? Object.keys(r.idx) : [])]))
      if (forca || H[f] !== N[f]) N[f] === undefined ? (delete W[f], delete r.idx[f]) : ((W[f] = N[f]), (r.idx[f] = N[f]));
  }
  g_reset(a) {
    const r = this.r,
      duro = a.includes('--hard'),
      leve = a.includes('--soft'),
      x = a.filter(y => y[0] !== '-');
    if (x.length && !duro && !leve) {
      const arq = x.filter(f => r.idx[f] !== undefined || this.arvore(this.cabeca())[f] !== undefined || f === '.');
      if (arq.length) return this.g_restore(['--staged', ...arq]);
    }
    const id = this.acha(x[0] || 'HEAD');
    if (duro) this.poe(id, true);
    else if (!leve) r.idx = { ...this.arvore(id) };
    r.ramo ? (r.ramos[r.ramo] = id) : (r.solto = id);
    r.merge = null;
    if (duro) this.diz(`HEAD está agora em ${id.slice(0, 7)} ${this.obj[id].msg.split('\n')[0]}`);
  }
  limpo(o) {
    const s = this.situacao();
    if (s.prep.length || s.mud.length || s.conf.length) erro(`erro: há mudanças que ainda não foram guardadas. Faça um commit ou use git stash antes de ${o}.`);
  }
  g_revert(a) {
    const r = this.r;
    this.limpo('desfazer');
    const id = this.acha(a.find(x => x[0] !== '-') || erro('fatal: diga qual commit desfazer, por exemplo: git revert HEAD')),
      c = this.obj[id],
      H = this.arvore(this.cabeca()),
      ant = this.arvore(c.pais[1] ? erro('erro: esse commit é uma mesclagem. Escolha um commit comum.') : c.pais[0]),
      N = { ...H };
    for (const f of new Set([...Object.keys(c.arv), ...Object.keys(ant)])) {
      if (c.arv[f] === ant[f]) continue;
      const j = junta(c.arv[f] || '', H[f] || '', ant[f] || '', c.pais[0] ? c.pais[0].slice(0, 7) : '');
      if (j.conflito) erro(`erro: não consegui desfazer ${id.slice(0, 7)}: outras mudanças mexeram nas mesmas linhas de ${f}.`);
      ant[f] === undefined && j.t === '' ? delete N[f] : (N[f] = j.t);
    }
    const msg = `Revert "${c.msg.split('\n')[0]}"`,
      novo = this.guarda(N, msg, [this.cabeca()]);
    this.poe(novo);
    r.ramo ? (r.ramos[r.ramo] = novo) : (r.solto = novo);
    this.diz(`[${r.ramo || 'HEAD desanexada'} ${novo.slice(0, 7)}] ${msg}`);
    this.contas(H, N);
  }
  vaiPara(nome) {
    const r = this.r;
    if (nome === '-') nome = r.antes || erro('fatal: ainda não houve troca de ramo');
    if (r.merge) erro('fatal: termine a mesclagem antes, com git commit ou git merge --abort');
    if (r.ramo === nome) return this.diz(`Já está em '${nome}'`);
    if (!r.ramos[nome] && r.rastro['origin/' + nome]) (r.ramos[nome] = r.rastro['origin/' + nome]), (r.segue[nome] = 'origin/' + nome);
    if (!r.ramos[nome]) erro(`fatal: o ramo '${nome}' não existe. Para criar, use git switch -c ${nome}`);
    this.poe(r.ramos[nome]);
    r.antes = r.ramo;
    r.ramo = nome;
    r.solto = null;
    this.diz(`Mudou para o ramo '${nome}'`);
  }
  cria(nome, de) {
    const r = this.r;
    if (!nome) erro('fatal: diga o nome do ramo');
    if (/\s|\.\.|^[-/]|[~^:?*]/.test(nome)) erro(`fatal: '${nome}' não serve como nome de ramo`);
    if (r.ramos[nome]) erro(`fatal: o ramo '${nome}' já existe`);
    const id = de ? this.acha(de) : this.cabeca();
    if (id) r.ramos[nome] = id;
    return id;
  }
  g_switch(a) {
    const r = this.r,
      c = a.findIndex(x => x === '-c' || x === '--create' || x === '-b');
    if (c >= 0) {
      const id = this.cria(a[c + 1], a[c + 2]);
      if (id && id !== this.cabeca()) this.poe(id);
      r.antes = r.ramo;
      r.ramo = a[c + 1];
      r.solto = null;
      return this.diz(`Mudou para um novo ramo '${a[c + 1]}'`);
    }
    if (a.includes('--detach') || a.includes('-d')) return this.solta(a.find(x => x[0] !== '-') || 'HEAD');
    const x = a.find(y => y[0] !== '-' || y === '-') || erro('fatal: diga para qual ramo ir');
    if (!r.ramos[x] && x !== '-' && !r.rastro['origin/' + x] && /^[0-9a-f]{4,10}$|^HEAD/.test(x)) erro(`fatal: "${x}" é uma versão, e não um ramo. Para visitar, use git switch --detach ${x}`);
    this.vaiPara(x);
  }
  solta(x) {
    const r = this.r,
      id = this.acha(x);
    this.poe(id);
    if (r.ramo) r.antes = r.ramo;
    r.ramo = null;
    r.solto = id;
    this.diz(`HEAD está agora em ${id.slice(0, 7)} ${this.obj[id].msg.split('\n')[0]}\nVocê está só visitando. Para voltar: git switch ${r.antes || 'main'}`);
  }
  g_checkout(a) {
    const r = this.r;
    if (a[0] === '-b') return this.g_switch(['-c', ...a.slice(1)]);
    const t = a.indexOf('--');
    if (t >= 0) return this.g_restore([...(t ? ['--source', a[0]] : []), ...a.slice(t + 1)]);
    if (!a[0]) erro('fatal: diga o ramo ou a versão');
    if (a[0] === '-' || r.ramos[a[0]] || r.rastro['origin/' + a[0]]) return this.vaiPara(a[0]);
    if (r.idx[a[0]] !== undefined) return this.g_restore(a);
    this.solta(a[0]);
  }
  g_branch(a) {
    const r = this.r,
      x = a.filter(y => y[0] !== '-');
    if (a.includes('-d') || a.includes('-D') || a.includes('--delete')) {
      if (!x.length) erro('fatal: diga qual ramo apagar');
      return x.forEach(n => {
        if (!r.ramos[n]) erro(`erro: o ramo '${n}' não existe`);
        if (n === r.ramo) erro(`erro: não dá para apagar o ramo '${n}', porque você está nele`);
        if (!a.includes('-D') && this.soEm(r.ramos[n], this.cabeca()).length) erro(`erro: o ramo '${n}' ainda não foi mesclado.`, `Se tiver certeza de que quer perder o trabalho dele, use git branch -D ${n}`);
        this.diz(`Ramo ${n} removido (era ${r.ramos[n].slice(0, 7)}).`);
        delete r.ramos[n];
        delete r.segue[n];
      });
    }
    if (a.includes('-m') || a.includes('-M')) {
      const [de, para] = x[1] ? x : [r.ramo, x[0]];
      if (!para) erro('fatal: diga o nome novo');
      if (r.ramos[de]) (r.ramos[para] = r.ramos[de]), de !== para && delete r.ramos[de];
      if (r.ramo === de) r.ramo = para;
      return;
    }
    if (a.includes('--show-current')) return this.diz(r.ramo || '');
    if (x.length) return void (this.cria(x[0], x[1]) || erro(`fatal: faça o primeiro commit antes de criar outro ramo`));
    const v = a.includes('-v') || a.includes('-vv'),
      L = Object.keys(r.ramos).sort().map(n => [n, r.ramos[n]]);
    if (!r.ramo) this.diz(`* (HEAD desanexada em ${r.solto.slice(0, 7)})`, 'v');
    L.forEach(([n, id]) => this.diz((n === r.ramo ? '* ' : '  ') + n + (v ? ` ${id.slice(0, 7)} ${this.obj[id].msg.split('\n')[0]}` : ''), n === r.ramo ? 'v' : ''));
    if (a.includes('-a') || a.includes('-r')) Object.keys(r.rastro).sort().forEach(n => this.diz('  remotes/' + n, 'r'));
  }
  g_merge(a) {
    const r = this.r;
    if (a.includes('--abort')) {
      if (!r.merge) erro('fatal: não há mesclagem para cancelar');
      this.poe(this.cabeca(), true);
      r.merge = null;
      return;
    }
    if (r.merge) erro('fatal: já há uma mesclagem em andamento. Resolva os conflitos e use git commit.');
    const m = a.indexOf('-m'),
      nome = a.find((x, i) => x[0] !== '-' && (m < 0 || i !== m + 1)) || erro('fatal: diga qual ramo juntar');
    this.mescla(this.acha(nome), nome, m >= 0 ? a[m + 1] : `Merge branch '${nome}'` + (r.ramo && r.ramo !== 'main' ? ` into ${r.ramo}` : ''), a.includes('--no-ff'));
  }
  mescla(o, nome, msg, semAvanco) {
    const r = this.r,
      h = this.cabeca();
    this.limpo('juntar');
    if (h && this.pais(h).includes(o)) return this.diz('Já está atualizado.');
    const A = this.arvore(h);
    if (!h || (this.pais(o).includes(h) && !semAvanco)) {
      this.poe(o);
      r.ramo ? (r.ramos[r.ramo] = o) : (r.solto = o);
      this.diz((h ? `Atualizando ${h.slice(0, 7)}..${o.slice(0, 7)}\n` : '') + 'Avanço rápido');
      return this.contas(A, this.arvore(o));
    }
    const B = this.arvore(this.comum(h, o)),
      D = this.arvore(o),
      N = { ...A },
      conf = new Set();
    for (const f of new Set([...Object.keys(B), ...Object.keys(D)])) {
      if (B[f] === D[f] || A[f] === D[f]) continue;
      if (D[f] === undefined) {
        if (A[f] === B[f]) delete N[f];
        else conf.add(f);
        continue;
      }
      const j = junta(B[f] || '', A[f] || '', D[f], nome);
      N[f] = j.t;
      if (j.conflito) conf.add(f);
      this.diz('Mesclagem automática de ' + f);
    }
    if (conf.size) {
      Object.assign(this.p.arq, N);
      for (const f of Object.keys(N)) if (!conf.has(f)) r.idx[f] = N[f];
      r.merge = { id: o, msg, conflitos: conf };
      conf.forEach(f => this.diz(`CONFLITO (conteúdo): conflito de mesclagem em ${f}`, 'r'));
      return this.diz('A mesclagem automática falhou; resolva os conflitos e faça o commit.');
    }
    const novo = this.guarda(N, msg, [h, o]);
    this.poe(novo);
    r.ramo ? (r.ramos[r.ramo] = novo) : (r.solto = novo);
    this.diz("Mesclagem feita pela estratégia 'ort'.");
    this.contas(A, N);
  }
  g_stash(a) {
    const r = this.r,
      c = a[0] && a[0][0] !== '-' ? a[0] : 'push',
      n = +((a[1] || '').match(/\d+/) || [0])[0];
    if (c === 'list') return r.stash.forEach((s, i) => this.diz(`stash@{${i}}: On ${s.ramo}: ${s.msg}`));
    if (c === 'push') {
      const s = this.situacao(),
        u = a.includes('-u') || a.includes('--include-untracked'),
        m = a.indexOf('-m');
      if (!this.cabeca()) erro('Você ainda não tem o primeiro commit');
      if (!s.prep.length && !s.mud.length && !(u && s.novos.length)) return this.diz('Nenhuma mudança local para guardar');
      const H = this.arvore(this.cabeca()),
        arq = {};
      for (const f of new Set([...Object.keys(H), ...Object.keys(r.idx), ...(u ? s.novos : [])])) arq[f] = this.p.arq[f];
      r.stash.unshift({ arq, base: H, ramo: r.ramo, msg: m >= 0 ? a[m + 1] : `${this.cabeca().slice(0, 7)} ${this.obj[this.cabeca()].msg}` });
      Object.keys(arq).forEach(f => H[f] === undefined && delete this.p.arq[f]);
      this.poe(this.cabeca(), true);
      return this.diz(`Mudanças guardadas: On ${r.ramo}: ${r.stash[0].msg}`);
    }
    if (!['pop', 'apply', 'drop', 'clear'].includes(c)) erro(`fatal: não conheço git stash ${c}`);
    if (c === 'clear') return void (r.stash = []);
    const s = r.stash[n] || erro('Não há nada guardado.');
    if (c !== 'drop') {
      const N = {};
      for (const [f, t] of Object.entries(s.arq)) {
        if (t === s.base[f]) continue;
        const j = junta(s.base[f] || '', this.p.arq[f] || '', t || '', 'guardado');
        if (j.conflito) erro(`erro: as mudanças guardadas batem com as atuais em ${f}. Faça um commit antes.`);
        N[f] = t === undefined ? undefined : j.t;
      }
      Object.entries(N).forEach(([f, t]) => (t === undefined ? delete this.p.arq[f] : (this.p.arq[f] = t)));
      this.g_status([]);
    }
    if (c !== 'apply') r.stash.splice(n, 1), this.diz(`stash@{${n}} removido`);
  }
  g_tag(a) {
    const r = this.r,
      m = a.indexOf('-m'),
      x = a.filter((y, i) => y[0] !== '-' && (m < 0 || i !== m + 1));
    if (a.includes('-d')) return x.forEach(t => (r.tags[t] ? (delete r.tags[t], this.diz(`Etiqueta '${t}' removida`)) : erro(`erro: a etiqueta '${t}' não existe`)));
    if (!x.length) return Object.keys(r.tags).sort().forEach(t => this.diz(t));
    if (r.tags[x[0]]) erro(`fatal: a etiqueta '${x[0]}' já existe`);
    r.tags[x[0]] = this.acha(x[1] || 'HEAD');
  }
  g_rm(a) {
    const r = this.r,
      so = a.includes('--cached');
    for (const f of this.casa(a.filter(x => x[0] !== '-'), Object.keys(r.idx))) {
      delete r.idx[f];
      if (!so) delete this.p.arq[f];
      this.diz(`rm '${f}'`);
    }
  }
  g_mv([a, b]) {
    const r = this.r;
    if (r.idx[a] === undefined) erro(`fatal: ${a} não está no Git`);
    this.c_mv([a, b]);
    r.idx[b] = r.idx[a];
    delete r.idx[a];
  }
  // ===== Remoto
  g_remote(a) {
    const r = this.r;
    if (a[0] === 'add') {
      if (!a[2]) erro('uso: git remote add origin <endereço>');
      if (r.remotos[a[1]]) erro(`erro: o remoto ${a[1]} já existe`);
      return void (r.remotos[a[1]] = a[2]);
    }
    if (a[0] === 'remove' || a[0] === 'rm') return void (delete r.remotos[a[1]] || 0);
    if (a[0] === 'set-url') return void (r.remotos[a[1]] = a[2]);
    Object.entries(r.remotos).forEach(([n, u]) => (a[0] === '-v' ? this.diz(`${n}\t${u} (fetch)\n${n}\t${u} (push)`) : this.diz(n)));
  }
  servidor(n = 'origin') {
    const u = this.r.remotos[n] || erro(`fatal: '${n}' não parece um repositório. Ligue com git remote add origin <endereço>.`);
    return this.hub[this.url(u)] || erro(`remote: Repository not found.\nfatal: o repositório ${u} não existe no GitHub. Confira o endereço.`);
  }
  g_push(a) {
    const r = this.r,
      u = a.includes('-u') || a.includes('--set-upstream'),
      x = a.filter(y => y[0] !== '-'),
      nome = x[0] || 'origin';
    const S = this.servidor(nome),
      url = this.url(r.remotos[nome]);
    if (a.includes('--delete') || a.includes('-d')) {
      if (!S.ramos[x[1]]) erro(`erro: o ramo ${x[1]} não existe no remoto`);
      delete S.ramos[x[1]];
      delete r.rastro[nome + '/' + x[1]];
      return this.diz(`Para ${url}\n - [removido]        ${x[1]}`);
    }
    if (a.includes('--tags') || r.tags[x[1]]) {
      const T = r.tags[x[1]] ? [x[1]] : Object.keys(r.tags),
        N = T.filter(t => !S.tags[t]);
      if (!N.length) return this.diz('Tudo atualizado');
      N.forEach(t => (S.tags[t] = r.tags[t]));
      return this.diz(`Para ${url}\n` + N.map(t => ` * [nova etiqueta]   ${t} -> ${t}`).join('\n'));
    }
    const ramo = x[1] || r.ramo,
      id = r.ramos[ramo];
    if (!id) erro(`erro: o ramo ${ramo} não tem nenhum commit para enviar`);
    if (!x[1] && !r.segue[ramo] && !u) erro(`fatal: o ramo ${ramo} ainda não está ligado a um ramo do remoto.`, 'Na primeira vez, use:', '', `    git push -u origin ${ramo}`);
    const la = S.ramos[ramo];
    if (la && la !== id && !this.pais(id).includes(la) && !a.includes('--force') && !a.includes('-f')) erro(`Para ${url}`, ` ! [rejeitado]       ${ramo} -> ${ramo}`, 'erro: o remoto tem commits que você ainda não tem.', 'Traga antes com git pull e envie de novo.');
    S.ramos[ramo] = id;
    r.rastro[nome + '/' + ramo] = id;
    if (u) r.segue[ramo] = nome + '/' + ramo;
    if (la === id) return this.diz('Tudo atualizado');
    this.diz(`Para ${url}\n ${la ? `  ${la.slice(0, 7)}..${id.slice(0, 7)}` : '* [novo ramo]      '}  ${ramo} -> ${ramo}` + (u ? `\nramo '${ramo}' configurado para acompanhar '${nome}/${ramo}'.` : ''));
  }
  g_fetch(a, quieto) {
    const r = this.r,
      nome = a.find(x => x[0] !== '-') || 'origin',
      S = this.servidor(nome),
      L = [];
    Object.entries(S.ramos).forEach(([k, id]) => {
      const q = nome + '/' + k;
      if (r.rastro[q] !== id) L.push(r.rastro[q] ? `   ${r.rastro[q].slice(0, 7)}..${id.slice(0, 7)}  ${k} -> ${q}` : ` * [novo ramo]      ${k} -> ${q}`);
      r.rastro[q] = id;
    });
    Object.assign(r.tags, S.tags);
    if (L.length && !quieto) this.diz(`De ${this.url(r.remotos[nome])}\n${L.join('\n')}`);
  }
  g_pull(a) {
    const r = this.r,
      x = a.filter(y => y[0] !== '-');
    this.g_fetch([x[0] || 'origin']);
    const q = x[1] ? `${x[0]}/${x[1]}` : r.segue[r.ramo] || erro(`Não há informação de acompanhamento para o ramo atual.`, `Use: git pull origin ${r.ramo}`);
    this.mescla(r.rastro[q] || erro(`fatal: o remoto não tem o ramo ${q}`), q, `Merge branch '${q.split('/').slice(1).join('/')}' of ${this.url(r.remotos[q.split('/')[0]])}`);
  }
  g_clone(a) {
    const x = a.filter(y => y[0] !== '-');
    if (!x[0]) erro('fatal: diga o endereço do repositório');
    const u = this.url(x[0]),
      S = this.hub[u] || erro(`remote: Repository not found.\nfatal: o repositório '${x[0]}' não foi encontrado`),
      d = x[1] || u.split('/').pop();
    if (this.aqui !== '~') erro('Saia da pasta atual com cd .. antes de clonar, para não pôr um repositório dentro do outro.');
    if (this.pastas[d]) erro(`fatal: a pasta '${d}' já existe`);
    this.pastas[d] = { arq: {}, repo: { ramos: {}, ramo: 'main', solto: null, idx: {}, tags: {}, stash: [], remotos: { origin: x[0] }, rastro: {}, segue: {}, merge: null } };
    this.diz(`Clonando em '${d}'...`);
    const volta = this.aqui;
    this.aqui = d;
    this.g_fetch([], true);
    const id = S.ramos.main;
    if (id) (this.r.ramos.main = id), (this.r.segue.main = 'origin/main'), Object.assign(this.p.arq, this.arvore(id)), Object.assign(this.r.idx, this.arvore(id));
    else this.diz('aviso: você clonou um repositório vazio.');
    this.aqui = volta;
    this.diz('Recebendo objetos: 100%, pronto.');
  }
  // ===== Conferência: o que interessa é o estado, e não os comandos
  assina(id, m = new Map()) {
    if (!id) return '-';
    if (!m.has(id)) {
      const c = this.obj[id];
      m.set(id, resumo(JSON.stringify(Object.entries(c.arv).map(([f, t]) => [f, t.trim().toLowerCase().replace(/\s+/g, ' ')]).sort()) + c.pais.map(p => this.assina(p, m)).sort()));
    }
    return m.get(id);
  }
}
const limpa = o => JSON.stringify(Object.entries(o).map(([f, t]) => [f, t.trim().toLowerCase().replace(/\s+/g, ' ')]).sort());
export function prepara(cmds) {
  const t = new Terminal();
  t.conf = { 'user.name': 'Ana Souza', 'user.email': 'ana@exemplo.com' };
  (cmds || []).forEach(c => t.faz(c));
  t.feitos = [];
  t.falhou = false;
  return t;
}
export function confere(eu, certo, usa = []) {
  const R = [];
  for (const d of Object.keys(certo.pastas)) {
    const b = certo.pastas[d],
      a = eu.pastas[d],
      onde = d === '~' ? '' : ` em ${d}`;
    if (!a) {
      R.push([`A pasta ${d} existe`, false, '']);
      continue;
    }
    const falta = Object.keys(b.arq).find(f => a.arq[f] === undefined),
      sobra = Object.keys(a.arq).find(f => b.arq[f] === undefined);
    if (Object.keys(b.arq).length || sobra) R.push([`Os arquivos${onde} estão certos`, limpa(a.arq) === limpa(b.arq), falta ? `Falta ${falta}.` : sobra ? `${sobra} não devia estar aqui.` : limpa(a.arq) !== limpa(b.arq) ? 'O conteúdo de um arquivo está diferente do pedido.' : '']);
    if (!b.repo) continue;
    if (!a.repo) {
      R.push([`O repositório existe${onde}`, false, 'Use git init dentro da pasta.']);
      continue;
    }
    const x = a.repo,
      y = b.repo;
    if (!Object.keys(y.ramos).length) R.push(['O repositório existe', true, '']);
    const f = (t, r) => t.pais(r.ramo ? r.ramos[r.ramo] : r.solto).length;
    const ra = Object.keys(x.ramos).sort().join(', '),
      rb = Object.keys(y.ramos).sort().join(', ');
    if (rb) {
      R.push([rb.includes(',') || ra !== rb ? `Ramos: ${rb}` : 'O ramo existe', ra === rb, ra === rb ? '' : `Agora há: ${ra || 'nenhum'}.`]);
      const ruim = Object.keys(y.ramos).find(k => x.ramos[k] && eu.assina(x.ramos[k]) !== certo.assina(y.ramos[k]));
      const na = f(eu, x),
        nb = f(certo, y);
      R.push(['Os commits guardam o que foi pedido', ra === rb && !ruim, !ruim ? '' : na < nb ? 'Falta guardar mudança com git commit.' : na > nb ? 'Há commits a mais.' : `O conteúdo guardado em ${ruim} está diferente do pedido.`]);
    }
    if ((y.ramo || '') !== (x.ramo || '') || rb.includes(',')) R.push([y.ramo ? `Você está em ${y.ramo}` : 'Você está visitando a versão antiga', (y.ramo || '') === (x.ramo || '') && (y.ramo || eu.assina(x.solto) === certo.assina(y.solto)), '']);
    const ia = limpa(x.idx) === limpa(y.idx);
    if (!ia || !igual(y.idx, certo.arvore(certo.cabeca(y)))) R.push(['A preparação está certa', ia, ia ? '' : 'Confira com git status o que está preparado.']);
    if (y.merge || x.merge) R.push(['A mesclagem terminou', !!y.merge === !!x.merge, 'Resolva os conflitos, use git add e git commit.']);
    if (y.stash.length || x.stash.length) R.push(['O que foi guardado para depois está certo', x.stash.length === y.stash.length, '']);
    const ta = Object.keys(x.tags).sort().join(', '),
      tb = Object.keys(y.tags).sort().join(', ');
    if (ta || tb) R.push([`Etiquetas: ${tb || 'nenhuma'}`, ta === tb && Object.keys(y.tags).every(k => eu.assina(x.tags[k]) === certo.assina(y.tags[k])), '']);
    if (Object.keys(y.remotos).length) R.push(['O endereço do GitHub está ligado', Object.keys(y.remotos).every(k => x.remotos[k] && eu.url(x.remotos[k]) === certo.url(y.remotos[k])), '']);
  }
  if (certo.conf['user.name'] && !eu.conf['user.name']) R.push(['O seu nome está configurado', false, '']);
  else if (usa.some(u => u.includes('user.name'))) R.push(['O seu nome está configurado', true, '']);
  if (certo.conf['user.email'] && !eu.conf['user.email']) R.push(['O seu e-mail está configurado', false, '']);
  else if (usa.some(u => u.includes('user.email'))) R.push(['O seu e-mail está configurado', true, '']);
  for (const u of Object.keys(certo.hub)) {
    const a = eu.hub[u],
      b = certo.hub[u],
      K = q => Object.keys(q.ramos).sort().join() + '|' + Object.keys(q.tags).sort().join();
    if (Object.keys(b.ramos).length) R.push(['O GitHub recebeu o seu trabalho', !!a && K(a) === K(b) && Object.keys(b.ramos).every(k => eu.assina(a.ramos[k]) === certo.assina(b.ramos[k])), '']);
  }
  usa.filter(u => !/user\./.test(u)).forEach(u => R.push([`Usa ${u}`, eu.feitos.some(f => f === u || f.startsWith(u + ' ') || (u.includes(' -') && u.split(' ').every(k => f.split(' ').includes(k)))), '']));
  return R;
}
