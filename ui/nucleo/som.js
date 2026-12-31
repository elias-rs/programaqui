// Avisos curtos feitos na hora e a voz das aulas, gravada antes e guardada no programa.
import { ap } from './loja.js';
let c = null;
function nota(f, t, d = 0.16, v = 0.09) {
  const o = c.createOscillator(),
    g = c.createGain();
  o.type = 'triangle';
  o.frequency.value = f;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0004, t + d);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + d + 0.02);
}
const T = { certo: [[659, 0], [880, 0.09]], erro: [[233, 0], [196, 0.12]], fim: [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.32]], passo: [[520, 0]] };
export function toca(n) {
  if (!ap().som) return;
  try {
    c = c || new AudioContext();
    if (c.state === 'suspended') c.resume();
    T[n].forEach(([f, t]) => nota(f, c.currentTime + t, n === 'passo' ? 0.07 : 0.2, n === 'passo' ? 0.04 : 0.09));
  } catch (e) {}
}
// O bell() das janelas feitas em Python
export function bipe() {
  if (!ap().som) return;
  try {
    c = c || new AudioContext();
    if (c.state === 'suspended') c.resume();
    nota(784, c.currentTime, 0.18, 0.08);
  } catch (e) {}
}
// Um .wav criado por um programa da pessoa, em base64
export async function tocaDados(b64) {
  try {
    c = c || new AudioContext();
    await c.resume();
    const f = c.createBufferSource();
    f.buffer = await c.decodeAudioData(Uint8Array.from(atob(b64), x => x.charCodeAt(0)).buffer);
    f.connect(c.destination);
    f.start();
  } catch (e) {}
}
let tempos = null,
  atual = null,
  vez = 0;
export const duracao = async (voz, id) => {
  if (!tempos) tempos = await fetch('voz/tempos.json').then(r => r.json()).catch(() => ({}));
  return ((tempos[voz] || {})[id] || 0) * 1000;
};
export function cala() {
  vez++;
  if (atual) {
    atual.pause();
    if (atual.src) URL.revokeObjectURL(atual.src);
    atual = null;
  }
}
// Segundo caminho, para sistemas em que o elemento de áudio não toca. Imita o que a aula usa dele
async function reserva(b) {
  c = c || new AudioContext();
  await c.resume();
  const f = c.createBufferSource(),
    ini = c.currentTime;
  f.buffer = await c.decodeAudioData(b);
  f.connect(c.destination);
  const x = {
    ended: false,
    paused: false,
    duration: f.buffer.duration,
    get currentTime() {
      return c.currentTime - ini;
    },
    pause() {
      x.paused = true;
      f.stop();
    }
  };
  f.onended = () => (x.ended = true);
  f.start();
  return x;
}
// Devolve o elemento de áudio, ou null se o som estiver desligado ou o sistema não tocar
export async function fala(id) {
  cala();
  const a = ap(),
    v = vez;
  if (!a.som) return null;
  try {
    const b = await fetch(`voz/${a.voz}/${id}.ogg`).then(r => (r.ok ? r.blob() : Promise.reject()));
    if (v !== vez) return null;
    const x = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/ogg' })));
    try {
      await x.play();
      if (v !== vez) return x.pause(), null;
      return (atual = x);
    } catch (e) {
      if (v !== vez) return null;
      return (atual = await reserva(await b.arrayBuffer()));
    }
  } catch (e) {
    return null;
  }
}
