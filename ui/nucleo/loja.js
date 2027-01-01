// Dados do perfil aberto. Só saem da memória cifrados, pelo núcleo em Rust. O visitante não grava nada.
import { api } from './ponte.js';
import { TEMAS, LING } from './temas.js';
const novo = () => ({ ap: null, prog: {}, cod: {}, arq: {}, dias: [], inf: {}, onde: 1 });
export const maquina = { versao: '', aparencia: null, perfis: [], nova: null };
export let perfil = null;
export let D = novo();
let espera = 0;
export const grava = () => {
  if (!perfil || !perfil.id) return;
  clearTimeout(espera);
  espera = setTimeout(despeja, 500);
};
export const despeja = () => {
  clearTimeout(espera);
  return perfil && perfil.id ? api('salvar', { dados: D }).catch(e => console.error(e)) : Promise.resolve();
};
export function abre(p, dados) {
  perfil = { id: p.id || '', nome: p.apelido || '', modo: p.modo || 'basico' };
  D = Object.assign(novo(), dados || {});
  // Na 0.3 as linguagens usavam os números 501 a 1050. Agora cada uma tem o seu milhar
  for (const k of ['prog', 'cod'])
    for (const n of Object.keys(D[k]))
      if (n > 500 && n < 1100) ((D[k][Math.floor((n - 1) / 100) * 1000 - 3000 + ((n - 1) % 100) + 1] ??= D[k][n]), delete D[k][n]);
  if (D.onde > 500 && D.onde < 1100) D.onde = Math.floor((D.onde - 1) / 100) * 1000 - 3000 + ((D.onde - 1) % 100) + 1;
  aplica();
}
export async function fecha() {
  await despeja();
  perfil = null;
  D = novo();
  aplica();
  await api('sair');
}

// ===== Aparência: tema, escala, voz. Sem perfil aberto, vale para o computador
export const ESCALAS = [80, 90, 100, 110, 125, 150];
const PADRAO = { tema: 'Noite azul', escala: 100, som: true, voz: 'dora', legenda: true, letra: 16, ajuda: true };
export const ap = () => Object.assign({}, PADRAO, maquina.aparencia, (perfil && D.ap) || {});
export const tema = () => TEMAS.find(t => t.n === ap().tema) || TEMAS[0];
let escala = 0;
export function aplica() {
  const t = tema(),
    r = document.documentElement,
    a = ap();
  for (const k in t) if (t[k][0] === '#') r.style.setProperty('--' + k, t[k]);
  for (const l in LING) r.style.setProperty('--l-' + l, LING[l][t.g]);
  r.style.setProperty('--letra', a.letra + 'px');
  r.style.colorScheme = t.g === 'e' ? 'dark' : 'light';
  if (a.escala !== escala) api('escala', { valor: (escala = a.escala) }).catch(() => {});
}
let tAp = 0;
export function muda(m) {
  const a = Object.assign(ap(), m);
  if (perfil) {
    D.ap = a;
    grava();
  } else {
    maquina.aparencia = a;
    clearTimeout(tAp);
    tAp = setTimeout(() => api('aparencia', { aparencia: a }).catch(() => {}), 400);
  }
  aplica();
}
export function passoEscala(d) {
  const i = ESCALAS.indexOf(ap().escala);
  muda({ escala: d ? ESCALAS[Math.max(0, Math.min(ESCALAS.length - 1, (i < 0 ? 2 : i) + d))] : 100 });
}

// ===== Progresso
const dia = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
export function conclui(n, nota) {
  const v = D.prog[n] || {},
    hoje = dia(new Date());
  D.prog[n] = { ok: 1, q: Math.max(v.q || 0, nota) };
  if (D.dias[D.dias.length - 1] !== hoje) D.dias = D.dias.concat(hoje).slice(-3000);
  grava();
}
export const feita = n => !!D.prog[n];
export function seguidos() {
  const S = new Set(D.dias),
    d = new Date();
  d.setHours(12, 0, 0, 0);
  if (!S.has(dia(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  for (; S.has(dia(d)); d.setDate(d.getDate() - 1)) n++;
  return n;
}
