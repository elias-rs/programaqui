import { h, ic, bt, troca } from '../nucleo/h.js';
import { api, noPrograma } from '../nucleo/ponte.js';
import { maquina, abre, despeja } from '../nucleo/loja.js';
import { vai, marca, btTema } from '../nucleo/app.js';
import { toca } from '../nucleo/som.js';
export default function Entrada() {
  const cx = h('div.cartao'),
    nota = h('span', { role: 'status' }),
    el = h(
      'div.entrada-t',
      {},
      h('div.e-topo', {}, btTema()),
      h(
        'div.e-lado',
        {},
        marca(84),
        h('h1', {}, 'Programaqui'),
        h('p', {}, 'Aprenda a programar do zero, com aulas em voz, Python de verdade e um passo de cada vez.')
      ),
      cx
    );
  let ocupado = false;
  const erro = h('p.erro-t', { role: 'alert' });
  const tenta = f => async () => {
    if (ocupado) return;
    ocupado = true;
    erro.textContent = '';
    try {
      await f();
    } catch (e) {
      toca('erro');
      erro.textContent = e.message || String(e);
    }
    ocupado = false;
  };
  const campo = (rot, tipo, extra = {}) => {
    const c = h('input', { type: tipo, autocomplete: 'off', maxlength: tipo === 'password' ? 128 : 40, ...extra });
    return { c, el: h('label.campo', {}, rot, c) };
  };
  const forma = (tit, partes, rot, f, volta) => {
    erro.textContent = '';
    troca(
      cx,
      h(
        'form',
        { onsubmit: e => (e.preventDefault(), tenta(f)()) },
        h('h2', {}, tit),
        partes,
        erro,
        h('div.linha', {}, volta && bt('Voltar', volta), h('button.bt.forte', { type: 'submit' }, rot))
      )
    );
    // O botão de enviar precisa ser do tipo submit
    cx.querySelector('.forte').type = 'submit';
    const c = cx.querySelector('input');
    if (c) c.focus();
  };
  const mostraCodigo = (codigo, segue) => {
    erro.textContent = '';
    troca(
      cx,
      h('h2', {}, 'Anote este código'),
      h('p', {}, 'Ele é a única forma de voltar ao perfil se você esquecer a senha. Não aparece de novo.'),
      h('output.codigo-r', {}, codigo),
      h('div.linha', {}, bt('Já anotei', segue, 'forte'))
    );
  };
  const entra = (p, dados) => (abre(p, dados), toca('certo'), vai({ infantil: 'Infantil', jovem: 'Jovem' }[p.modo] || 'Inicio'));
  const lista = () => {
    erro.textContent = '';
    const L = maquina.perfis;
    troca(
      cx,
      h('h2', {}, L.length ? 'Quem vai programar?' : 'Boas-vindas'),
      L.length
        ? h(
            'div.perfis',
            {},
            L.map(p => h('button', { onclick: () => senha(p) }, h('span.foto', {}, p.apelido.slice(0, 1).toUpperCase()), p.apelido))
          )
        : h('p', {}, 'Crie um perfil para guardar seu progresso neste computador. Não pede e-mail nem internet.'),
      h(
        'div.linha',
        {},
        bt('Criar perfil', novo, L.length ? '' : 'forte', 'mais'),
        bt('Entrar como visitante', () => entra({}, null))
      ),
      h('p.fraco', {}, 'Visitante não deixa nada gravado.'),
      noPrograma ? null : h('p.fraco', {}, 'Modo de ensaio: nada será gravado.'),
      h(
        'div.versao',
        {},
        h('span', {}, 'Versão ' + maquina.versao),
        h('button.elo', { onclick: tenta(procura) }, 'Procurar atualização'),
        nota
      ),
      erro
    );
  };
  const senha = p => {
    const s = campo('Senha', 'password');
    forma(
      'Olá, ' + p.apelido,
      [
        s.el,
        h(
          'div.linha',
          {},
          h('button.elo', { onclick: () => recupera(p) }, 'Esqueci a senha'),
          h('button.elo', { onclick: () => apaga(p) }, 'Apagar perfil')
        )
      ],
      'Entrar',
      async () => entra(p, (await api('entrar', { id: p.id, senha: s.c.value })).dados),
      lista
    );
  };
  const novo = () => {
    const n = campo('Apelido', 'text'),
      a = campo('Senha, com 4 caracteres ou mais', 'password'),
      b = campo('Repita a senha', 'password');
    let modo = 'basico';
    const fases = [
      ['infantil', 'Criança'],
      ['jovem', 'Jovem'],
      ['basico', 'Adulto']
    ].map(([id, nome]) =>
      h(
        'button',
        {
          type: 'button',
          'aria-pressed': id === modo,
          onclick: e => ((modo = id), fases.forEach(x => x.setAttribute('aria-pressed', x === e.currentTarget)))
        },
        nome
      )
    );
    forma(
      'Novo perfil',
      [n.el, h('div.campo', {}, 'Fase', h('div.fases-e', { role: 'group', 'aria-label': 'Fase' }, fases)), a.el, b.el],
      'Criar perfil',
      async () => {
        const apelido = n.c.value.trim();
        if (!apelido) throw new Error('Escolha um apelido.');
        if (a.c.value !== b.c.value) throw new Error('As duas senhas estão diferentes.');
        const senha = a.c.value,
          r = await api('criar', { apelido, senha, modo }),
          p = { id: r.id, apelido, modo };
        maquina.perfis.push(p);
        await api('entrar', { id: r.id, senha });
        mostraCodigo(r.codigo, () => entra(p, null));
      },
      lista
    );
  };
  const recupera = p => {
    const c = campo('Código de recuperação', 'text'),
      a = campo('Nova senha', 'password'),
      b = campo('Repita a nova senha', 'password');
    forma(
      'Recuperar ' + p.apelido,
      [c.el, a.el, b.el],
      'Trocar a senha',
      async () => {
        if (a.c.value !== b.c.value) throw new Error('As duas senhas estão diferentes.');
        const nova = a.c.value,
          r = await api('recuperar', { id: p.id, codigo: c.c.value, nova }),
          d = (await api('entrar', { id: p.id, senha: nova })).dados;
        mostraCodigo(r.codigo, () => entra(p, d));
      },
      () => senha(p)
    );
  };
  const apaga = p => {
    const s = campo('Digite a senha para confirmar', 'password');
    forma(
      'Apagar ' + p.apelido + '?',
      [h('p', {}, 'O progresso e os arquivos deste perfil somem para sempre.'), s.el],
      'Apagar para sempre',
      async () => {
        await api('apagar', { id: p.id, senha: s.c.value });
        maquina.perfis = maquina.perfis.filter(x => x !== p);
        lista();
      },
      () => senha(p)
    );
  };
  async function procura() {
    nota.textContent = 'Procurando...';
    try {
      const r = await api('atualizar');
      if (!r.nova) return (nota.textContent = 'Você já tem a versão mais nova.');
      troca(
        nota,
        `Versão ${r.versao} disponível. `,
        h(
          'button.elo',
          { onclick: r.jeito === 'pagina' ? () => api('pagina') : tenta(instala) },
          r.jeito === 'pagina' ? 'Abrir a página' : 'Atualizar agora'
        )
      );
    } catch (e) {
      nota.textContent = e.message;
    }
  }
  async function instala() {
    window.__andamento = p => (nota.textContent = p < 100 ? `Baixando, ${p}%` : 'Conferindo e instalando...');
    nota.textContent = 'Baixando...';
    try {
      const r = await api('instalar');
      troca(
        nota,
        `Versão ${r.versao} pronta. `,
        h('button.elo', { onclick: async () => (await despeja(), api('reiniciar')) }, 'Reiniciar o programa')
      );
    } catch (e) {
      nota.textContent = e.message;
    }
  }
  lista();
  return { el };
}
