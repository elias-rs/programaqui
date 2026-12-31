// Conversa com o núcleo em Rust. Cada pedido leva um número e volta por window.__resposta.
import chave from './chave.js';
const abertos = new Map();
let n = 0;
window.__resposta = (id, ok, dados) => {
  const p = abertos.get(id);
  if (!p) return;
  abertos.delete(id);
  ok ? p[0](dados) : p[1](new Error(dados));
};
// Fora do programa (desenvolvimento em um navegador comum), nada é gravado
const ensaio = (() => {
  const P = [];
  // No ensaio, o servidor de testes faz o papel do núcleo para compilar e executar
  const of = (cmd, d = {}) => fetch('/oficina', { method: 'POST', body: JSON.stringify({ cmd, ...d }) }).then(r => r.json()).then(r => (r && r.Err ? Promise.reject(new Error(r.Err)) : r && r.Ok ? r.Ok : r));
  const o = {
    confere: d => of('confere', d),
    compila: d => of('compila', d),
    executa: d => of('executa', d),
    responde: d => of('responde', d),
    para: () => of('para', { ling: 'node' }),
    site: () => null,
    abre: async d => {
      o.vez = d.n;
      await of('abre', d);
      const ouve = async () => {
        if (o.vez !== d.n) return;
        const V = await of('ouve', d);
        V.forEach(x => window.__programa([d.n, ...x]));
        if (!V.some(x => x[1] !== null)) setTimeout(ouve, 40);
      };
      ouve();
      return null;
    },
    inicio: () => ({
      perfis: P.map(p => ({ id: p.id, apelido: p.apelido, modo: p.modo })),
      fraco: false,
      layout: '',
      versao: 'ensaio',
      aparencia: null
    }),
    criar: d => {
      if (P.some(p => p.apelido === d.apelido)) throw 'Já existe um perfil com esse apelido.';
      if ((d.senha || '').length < 4) throw 'A senha precisa ter pelo menos 4 caracteres.';
      const p = { ...d, id: 'p' + P.length, dados: null };
      P.push(p);
      return { id: p.id, codigo: 'AAAA-BBBB-CCCC-DDDD' };
    },
    entrar: d => {
      const p = P.find(x => x.id === d.id);
      if (p.senha !== d.senha) throw 'Senha incorreta.';
      o.quem = p;
      return { dados: p.dados };
    },
    recuperar: d => {
      const p = P.find(x => x.id === d.id);
      if (d.codigo !== 'AAAA-BBBB-CCCC-DDDD') throw 'O código não confere.';
      p.senha = d.nova;
      return { codigo: 'EEEE-FFFF-GGGG-HHHH' };
    },
    apagar: d => {
      const i = P.findIndex(x => x.id === d.id);
      if (P[i].senha !== d.senha) throw 'Senha incorreta.';
      P.splice(i, 1);
      return null;
    },
    salvar: d => {
      if (o.quem) o.quem.dados = JSON.parse(JSON.stringify(d.dados));
      return null;
    },
    sair: () => {
      o.quem = null;
      return null;
    },
    aparencia: () => null,
    atualizar: () => {
      throw 'Disponível só no programa instalado.';
    },
    instalar: () => {
      throw 'Disponível só no programa instalado.';
    },
    reiniciar: () => null,
    pagina: () => null,
    telaCheia: () => null,
    escala: d => {
      document.documentElement.style.zoom = d.valor / 100;
      return null;
    }
  };
  return o;
})();
export const noPrograma = !!window.ipc;
export function api(cmd, dados = {}) {
  if (!noPrograma)
    return new Promise((s, f) =>
      setTimeout(() => {
        try {
          s(ensaio[cmd](dados));
        } catch (e) {
          f(e instanceof Error ? e : new Error(e));
        }
      }, 5)
    );
  return new Promise((s, f) => {
    const id = ++n;
    abertos.set(id, [s, f]);
    window.ipc.postMessage(chave + JSON.stringify({ id, cmd, dados }));
  });
}
