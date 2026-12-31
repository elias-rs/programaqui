// Desenha a janela que o programa em Python criou e devolve a ele os cliques, as teclas e o tempo.
// O desenho vem pronto do motor (py/tk.py): cada peça é { id, t: tipo, o: opções, x: texto, v: valor, g: posição, f: filhos }.
import { h, troca, ic, bt } from './h.js';
import { bipe } from './som.js';
const cor = c => {
  if (!c) return '';
  const m = /^gr[ae]y(\d{1,3})$/i.exec(c);
  if (m) return `rgb(${[0, 0, 0].map(() => Math.round(+m[1] * 2.55)).join()})`;
  if (/^#[0-9a-f]{9}$/i.test(c)) return '#' + c.slice(1, 3) + c.slice(4, 6) + c.slice(7, 9);
  return /^System/i.test(c) ? '#f0f0f0' : c;
};
const letra = (f, z = 1) => {
  if (!f) return null;
  const p = Array.isArray(f) ? f : String(f).split(/\s+/).map(x => (/^-?\d+$/.test(x) ? +x : x)),
    i = p.findIndex(x => typeof x === 'number'),
    nome = i < 0 ? p.join(' ') : p.slice(0, i).join(' '),
    n = i < 0 ? 10 : p[i],
    e = i < 0 ? '' : p.slice(i + 1).join(' ');
  return `${/italic/.test(e) ? 'italic ' : ''}${/bold/.test(e) ? '700 ' : '400 '}${Math.round((n < 0 ? -n : n * 1.33) * z)}px ${/courier|mono|consol/i.test(nome) ? "'JetBrains Mono',monospace" : `"${nome.replace(/"/g, '')}",Arial,'Liberation Sans',sans-serif`}`;
};
const par = v => (Array.isArray(v) ? v : [v || 0, v || 0]),
  px = v => (+v || 0) + 'px',
  ANC = { n: [0, -1], ne: [1, -1], e: [1, 0], se: [1, 1], s: [0, 1], sw: [-1, 1], w: [-1, 0], nw: [-1, -1], center: [0, 0] },
  LADO = ['flex-start', 'center', 'flex-end'];
const chave = e => {
  const k = e.key,
    n = { ' ': 'space', Enter: 'Return', Backspace: 'BackSpace', ArrowLeft: 'Left', ArrowRight: 'Right', ArrowUp: 'Up', ArrowDown: 'Down', Escape: 'Escape', Tab: 'Tab', Delete: 'Delete', PageUp: 'Prior', PageDown: 'Next', Home: 'Home', End: 'End', '+': 'plus', '-': 'minus', '.': 'period', ',': 'comma' }[k] || (k === 'Shift' || k === 'Control' ? k + '_L' : k);
  return ((e.ctrlKey && k !== 'Control' ? 'Control-' : '') + n);
};
// manda(evs) e responde(x) falam com o motor e devolvem o quadro novo
export function janela({ manda, responde, aoErro, quieta }) {
  const el = h('div.janelas'),
    peças = new Map(),
    imagens = new Map(),
    fila = [];
  let vivo = true,
    ocupada = false,
    relogio = 0,
    ultimo = 0,
    avisos = [],
    pergunta = null,
    focoPy = null,
    modal = null;
  const envia = (...e) => {
    if (!vivo || pergunta || avisos.length) return;
    // Movimentos seguidos do mouse viram um só
    const u = fila[fila.length - 1];
    if (e[0] === 'mouse' && e[2] === 'Motion' && u && u[2] === 'Motion' && u[1] === e[1]) fila.pop();
    fila.push(e);
    anda();
  };
  async function anda() {
    if (ocupada || !fila.length || !vivo || pergunta) return;
    ocupada = true;
    const evs = fila.splice(0);
    evs.forEach(e => /digita|combo/.test(e[0]) && peças.get(e[1]) && (peças.get(e[1]).mandado = e[2]));
    try {
      const q = await manda(evs);
      ocupada = false;
      if (vivo && q) mostra(q);
    } catch (e) {
      ocupada = false;
    }
    anda();
  }
  function tempo(espera) {
    clearTimeout(relogio);
    if (espera === null || espera === undefined || !vivo) return;
    relogio = setTimeout(() => {
      const ag = performance.now(),
        ms = Math.min(200, Math.max(1, Math.round(ag - ultimo)));
      if (document.hidden || !el.isConnected || pergunta || avisos.length) {
        ultimo = ag;
        return tempo(100);
      }
      ultimo = ag;
      fila.push(['passa', ms]);
      anda();
    }, Math.max(4, Math.min(espera, 200)));
  }
  // ===== Peças
  const nova = d => {
    const id = d.id,
      p = { t: d.t };
    const click = () => envia('clica', id);
    if (d.t === 'Tk' || d.t === 'Toplevel') {
      p.tit = h('b');
      p.menu = h('div.jan-m', { role: 'menubar' });
      p.corpo = h('div.jan-c');
      p.el = h('section.jan', { tabindex: 0, 'aria-label': 'Janela do programa' }, h('div.jan-b', {}, p.tit, h('button', { 'aria-label': 'Fechar a janela', tabindex: -1, onclick: () => envia('fecha', id) }, ic('fecha', 13, 2.4))), p.menu, p.corpo);
    } else if (d.t === 'Button') p.el = p.corpo = h('button.tk-b', { onclick: click });
    else if (d.t === 'Checkbutton' || d.t === 'Radiobutton') {
      p.in = h('input', { type: d.t === 'Checkbutton' ? 'checkbox' : 'radio', onclick: e => (e.preventDefault(), click()) });
      p.tx = h('span');
      p.el = h('label.tk-m', {}, p.in, p.tx);
    } else if (/^(Entry|Spinbox|Combobox|Text)$/.test(d.t)) {
      p.el = d.t === 'Text' ? h('textarea.tk-e', { spellcheck: 'false' }) : h('input.tk-e', { spellcheck: 'false', autocomplete: 'off' });
      if (d.t === 'Combobox') {
        p.ls = h('datalist', { id: 'tk-l' + id });
        p.el.setAttribute('list', 'tk-l' + id);
      }
      if (d.t === 'Spinbox') p.el.type = 'number';
      p.el.addEventListener('input', () => {
        p.v = p.el.value;
        envia(d.t === 'Combobox' && [...p.ls.children].some(o => o.value === p.v) ? 'combo' : 'digita', id, p.v);
      });
      p.el.addEventListener('focus', () => focoPy !== id && ((focoPy = id), envia('foco', id)));
    } else if (d.t === 'Listbox') {
      p.el = h('ul.tk-l', { tabindex: 0, role: 'listbox' });
      p.el.addEventListener('click', e => {
        const i = [...p.el.children].indexOf(e.target.closest('li'));
        if (i >= 0) envia('escolhe', id, [i]);
      });
      p.el.addEventListener('keydown', e => {
        const a = [...p.el.children].findIndex(x => x.classList.contains('sel')),
          i = e.key === 'ArrowDown' ? a + 1 : e.key === 'ArrowUp' ? a - 1 : -9;
        if (i >= 0 && i < p.el.children.length) (e.preventDefault(), e.stopPropagation(), envia('escolhe', id, [i]));
      });
    } else if (d.t === 'Scale') {
      p.in = h('input', { type: 'range', oninput: () => ((p.tx.textContent = p.in.value), envia('escala', id, +p.in.value)) });
      p.tx = h('small');
      p.rt = h('small');
      p.el = h('div.tk-s', {}, p.rt, p.tx, p.in);
    } else if (d.t === 'Canvas') {
      p.el = h('canvas.tk-c');
      const onde = (nome, e) => {
        const r = p.el.getBoundingClientRect();
        envia('mouse', id, nome, Math.round(((e.clientX - r.left) * p.w) / r.width), Math.round(((e.clientY - r.top) * p.h) / r.height), e.button + 1 || 1);
      };
      p.el.addEventListener('pointerdown', e => (p.el.setPointerCapture(e.pointerId), onde('Button-' + (e.button + 1), e)));
      p.el.addEventListener('pointerup', e => p.b.includes('ButtonRelease-1') && onde('ButtonRelease-1', e));
      p.el.addEventListener('dblclick', e => p.b.includes('Button-Double-1') && onde('Button-Double-1', e));
      p.el.addEventListener('pointermove', e => {
        if (e.buttons & 1 && p.b.includes('B1-Motion')) onde('B1-Motion', e);
        else if (p.bm) onde('Motion', e);
      });
    } else if (d.t === 'Progressbar') (p.barra = h('i')), (p.el = h('div.tk-p', {}, p.barra));
    else if (d.t === 'LabelFrame') (p.tx = h('legend')), (p.corpo = h('div.tk-f')), (p.el = h('fieldset.tk-q', {}, p.tx, p.corpo));
    else if (d.t === 'Frame') p.el = p.corpo = h('div.tk-f');
    else if (d.t === 'Separator') p.el = h('hr.tk-h');
    else if (d.t === 'Scrollbar') p.el = h('span', { hidden: true });
    else p.el = h('div.tk-t');
    p.el.dataset.tk = id;
    peças.set(id, p);
    return p;
  };
  const figura = m => {
    if (m.p) {
      const c = document.createElement('canvas');
      c.width = Math.max(1, m.w);
      c.height = Math.max(1, m.h);
      const x = c.getContext('2d');
      for (const [a, b, n, k] of m.p) (x.fillStyle = cor(k)), x.fillRect(a, b, n, 1);
      imagens.set(m.id, c);
    }
    return imagens.get(m.id);
  };
  function pinta(p, d) {
    const w = +d.o.width || 378,
      a = +d.o.height || 265,
      z = Math.min(3, window.devicePixelRatio || 1) * 1.5;
    if (p.w !== w || p.h !== a) {
      p.w = w;
      p.h = a;
      p.el.width = w * z;
      p.el.height = a * z;
      p.el.style.width = w + 'px';
      p.el.style.height = a + 'px';
    }
    const x = p.el.getContext('2d');
    x.setTransform(z, 0, 0, z, 0, 0);
    x.fillStyle = cor(d.o.background) || '#f0f0f0';
    x.fillRect(0, 0, w, a);
    for (const { t, c, o } of d.it || []) {
      const lw = o.width === undefined ? 1 : +o.width,
        cheio = o.fill !== undefined ? cor(o.fill) : t === 'line' || t === 'text' ? '#000' : '',
        risco = t === 'line' ? '' : o.outline !== undefined ? cor(o.outline) : t === 'polygon' ? '' : '#000';
      x.lineWidth = lw;
      x.setLineDash(o.dash ? [].concat(o.dash).map(Number) : []);
      x.beginPath();
      if (t === 'line') {
        if (o.smooth && c.length > 4) {
          x.moveTo(c[0], c[1]);
          for (let i = 2; i < c.length - 2; i += 2) x.quadraticCurveTo(c[i], c[i + 1], i + 4 >= c.length ? c[i + 2] : (c[i] + c[i + 2]) / 2, i + 4 >= c.length ? c[i + 3] : (c[i + 1] + c[i + 3]) / 2);
        } else for (let i = 0; i < c.length; i += 2) x[i ? 'lineTo' : 'moveTo'](c[i], c[i + 1]);
        x.lineCap = o.capstyle === 'round' ? 'round' : 'butt';
        x.lineJoin = 'round';
        x.strokeStyle = cheio;
        if (cheio && lw) x.stroke();
        if (o.arrow && o.arrow !== 'none')
          for (const [i, j] of [...(o.arrow !== 'first' ? [[c.length - 2, c.length - 4]] : []), ...(o.arrow !== 'last' ? [[0, 2]] : [])]) {
            const g = Math.atan2(c[i + 1] - c[j + 1], c[i] - c[j]);
            x.beginPath();
            x.moveTo(c[i] + Math.cos(g) * 4, c[i + 1] + Math.sin(g) * 4);
            for (const s of [2.6, -2.6]) x.lineTo(c[i] + Math.cos(g + s) * 10, c[i + 1] + Math.sin(g + s) * 10);
            x.fillStyle = cheio;
            x.fill();
          }
        continue;
      }
      if (t === 'text') {
        x.font = letra(o.font) || "400 13px Arial,'Liberation Sans',sans-serif";
        const [ax, ay] = ANC[o.anchor] || [0, 0],
          L = String(o.text ?? '').split('\n'),
          at = parseFloat(/(\d+)px/.exec(x.font)[1]) * 1.2;
        x.textAlign = ax < 0 ? 'left' : ax > 0 ? 'right' : 'center';
        x.textBaseline = 'middle';
        x.fillStyle = cheio;
        const y0 = c[1] - (ay * (at * L.length)) / 2 - ((L.length - 1) * at) / 2;
        L.forEach((l, i) => x.fillText(l, c[0], y0 + i * at));
        continue;
      }
      if (t === 'image') {
        const m = o.image && typeof o.image === 'object' && figura(o.image);
        if (!m) continue;
        const [ax, ay] = ANC[o.anchor] || [0, 0];
        x.imageSmoothingEnabled = false;
        x.drawImage(m, c[0] - (m.width * (1 + ax)) / 2, c[1] - (m.height * (1 + ay)) / 2);
        continue;
      }
      if (t === 'rectangle') x.rect(c[0], c[1], c[2] - c[0], c[3] - c[1]);
      else if (t === 'oval') x.ellipse((c[0] + c[2]) / 2, (c[1] + c[3]) / 2, Math.abs(c[2] - c[0]) / 2, Math.abs(c[3] - c[1]) / 2, 0, 0, 7);
      else if (t === 'arc') {
        const i = (-(+o.start || 0) * Math.PI) / 180,
          f = i - ((o.extent === undefined ? 90 : +o.extent) * Math.PI) / 180,
          cx = (c[0] + c[2]) / 2,
          cy = (c[1] + c[3]) / 2,
          e = o.style || 'pieslice';
        if (e === 'pieslice') x.moveTo(cx, cy);
        x.ellipse(cx, cy, Math.abs(c[2] - c[0]) / 2, Math.abs(c[3] - c[1]) / 2, 0, i, f, f < i);
        if (e !== 'arc') x.closePath();
        if (e === 'arc') {
          x.strokeStyle = risco || '#000';
          x.stroke();
          continue;
        }
      } else if (t === 'polygon') {
        for (let i = 0; i < c.length; i += 2) x[i ? 'lineTo' : 'moveTo'](c[i], c[i + 1]);
        x.closePath();
      }
      if (cheio) (x.fillStyle = cheio), x.fill();
      if (risco && lw) (x.strokeStyle = risco), x.stroke();
    }
  }
  // ===== Posição
  const vaga = (p, g) => {
    // o espaço de uma peça no pack
    const [l, r] = par(g.padx),
      [t, b] = par(g.pady),
      vert = !/left|right/.test(g.side || 'top'),
      [ax, ay] = ANC[g.anchor] || [0, 0],
      fx = /x|both/.test(g.fill || ''),
      fy = /y|both/.test(g.fill || '');
    const s = h('div.tk-v', { estilo: `padding:${px(t)} ${px(r)} ${px(b)} ${px(l)};flex:${+g.expand || g.expand === 'yes' || g.expand === 'both' ? '1 1 auto' : 'none'};justify-content:${LADO[ax + 1]};align-items:${LADO[ay + 1]}` }, p.el);
    p.el.style.flex = fx ? '1 1 auto' : 'none';
    p.el.style.alignSelf = fy ? 'stretch' : '';
    return [s, vert];
  };
  const empilha = L => {
    if (!L.length) return null;
    const [d, ...r] = L,
      g = d.g[1],
      [s, vert] = vaga(peças.get(d.id), g),
      resto = empilha(r),
      fim = /bottom|right/.test(g.side || '');
    return h(vert ? 'div.tk-col' : 'div.tk-lin', {}, fim && (resto || h('div.tk-col')), s, !fim && resto);
  };
  const assina = L => JSON.stringify(L.map(d => [d.id, d.g]));
  function arruma(p, d) {
    const L = d.f || [],
      a = assina(L) + JSON.stringify(d.cr || 0);
    if (a === p.arr) return;
    p.arr = a;
    const c = p.corpo,
      foc = document.activeElement;
    const pos = L.filter(x => x.g[0] === 'place'),
      gr = L.filter(x => x.g[0] === 'grid'),
      pk = L.filter(x => x.g[0] === 'pack');
    if (gr.length) {
      const [cols, lins] = d.cr || [{}, {}],
        nc = Math.max(...gr.map(x => (+x.g[1].column || 0) + (+x.g[1].columnspan || 1)), ...Object.keys(cols).map(k => +k + 1)),
        nl = Math.max(...gr.map(x => (+x.g[1].row || 0) + (+x.g[1].rowspan || 1)), ...Object.keys(lins).map(k => +k + 1)),
        tam = (o, n) => Array.from({ length: n }, (_, i) => (o[i] ? `minmax(${+o[i][1] ? px(o[i][1]) : 'min-content'},${+o[i][0] ? o[i][0] + 'fr' : 'auto'})` : 'auto')).join(' '),
        temP = o => Object.values(o).some(x => +x[0]);
      const g = h('div.tk-g', { estilo: `grid-template-columns:${tam(cols, nc)};grid-template-rows:${tam(lins, nl)};justify-content:${temP(cols) ? 'stretch' : 'center'};align-content:${temP(lins) ? 'stretch' : 'center'}` });
      gr.forEach(x => {
        const o = x.g[1],
          s = String(o.sticky || ''),
          e = peças.get(x.id).el,
          [l, r] = par(o.padx),
          [t, b] = par(o.pady),
          al = (i, f) => (s.includes(i) && s.includes(f) ? 'stretch' : s.includes(i) ? 'start' : s.includes(f) ? 'end' : 'center');
        const v = h('div.tk-x', { estilo: `grid-area:${(+o.row || 0) + 1}/${(+o.column || 0) + 1}/span ${+o.rowspan || 1}/span ${+o.columnspan || 1};padding:${px(t)} ${px(r)} ${px(b)} ${px(l)};justify-items:${al('w', 'e')};align-items:${al('n', 's')}` }, e);
        e.style.flex = '';
        g.append(v);
      });
      troca(c, g);
    } else troca(c, empilha(pk));
    pos.forEach(x => {
      const o = x.g[1],
        [ax, ay] = ANC[o.anchor || 'nw'],
        e = peças.get(x.id).el;
      c.append(h('div.tk-a', { estilo: `left:calc(${(+o.relx || 0) * 100}% + ${px(o.x)});top:calc(${(+o.rely || 0) * 100}% + ${px(o.y)});transform:translate(${-50 * (1 + ax)}%,${-50 * (1 + ay)}%);${o.width ? `width:${px(o.width)};` : ''}${o.height ? `height:${px(o.height)};` : ''}${o.relwidth ? `width:${o.relwidth * 100}%;` : ''}${o.relheight ? `height:${o.relheight * 100}%;` : ''}` }, e));
    });
    if (foc && foc !== document.activeElement && c.contains(foc)) foc.focus({ preventScroll: true });
  }
  const menus = (L, mid) =>
    L.map(m => {
      if (m.t === 'linha') return h('hr');
      if (m.L) {
        const d = h('details', {}, h('summary', {}, m.r), h('div.jan-s', {}, menus(m.L, m.m)));
        d.addEventListener('toggle', () => d.open && el.querySelectorAll('.jan-m details[open]').forEach(x => x !== d && !x.contains(d) && (x.open = false)));
        return d;
      }
      return h('button', { disabled: m.off, onclick: () => (el.querySelectorAll('details[open]').forEach(x => (x.open = false)), envia('menu', mid, m.i)) }, h('span', {}, (m.on ? '✓ ' : '') + m.r), m.a && h('small', {}, m.a));
    });
  function atualiza(d) {
    const p = peças.get(d.id) || nova(d),
      o = d.o,
      e = p.el,
      s = e.style,
      jan = d.t === 'Tk' || d.t === 'Toplevel';
    p.b = d.b || [];
    p.bm = p.b.includes('Motion');
    (d.f || []).forEach(atualiza);
    if (d.t !== 'Canvas' && d.t !== 'Scale') {
      const alvo = jan ? p.corpo : e,
        f = letra(o.font);
      alvo.style.background = cor(o.background);
      alvo.style.color = cor(o.foreground);
      if (f) alvo.style.font = f;
    }
    if (jan) {
      p.tit.textContent = o.title || 'tk';
      const g = /^(\d+)x(\d+)/.exec(o.geometry || '');
      if (g) (p.corpo.style.width = g[1] + 'px'), (p.corpo.style.height = g[2] + 'px');
      const m = JSON.stringify(d.menu || 0);
      if (m !== p.mm) (p.mm = m), troca(p.menu, d.menu ? menus(d.menu, d.mid) : null);
      p.menu.hidden = !d.menu;
    }
    if (p.corpo && d.t !== 'Button') {
      arruma(p, d);
      if (d.t === 'LabelFrame') p.tx.textContent = d.x;
      if (d.t === 'Frame' && (o.width || o.height) && !(d.f || []).length) (s.minWidth = px(o.width)), (s.minHeight = px(o.height));
      return p;
    }
    const morta = o.state === 'disabled';
    if (d.t === 'Label' || d.t === 'Message' || d.t === 'Button') {
      const m = d.im && figura(d.im);
      if (m || p.fig) {
        if (m !== p.fig || (d.im && d.im.p) || p.x !== d.x) {
          p.fig = m;
          const c = m && h('canvas', { width: m.width, height: m.height });
          if (c) c.getContext('2d').drawImage(m, 0, 0);
          troca(e, c, (o.compound || !m) && h('span', {}, d.x));
        }
      } else if (p.x !== d.x) e.textContent = d.x || '\u200b';
      p.x = d.x;
      s.minWidth = o.width && !d.im ? o.width + 'ch' : '';
      if (o.height && !d.im) s.minHeight = o.height * 1.35 + 'em';
      if (o.wraplength) s.maxWidth = px(o.wraplength), (s.whiteSpace = 'pre-wrap');
      if (o.padx !== undefined || o.pady !== undefined) s.padding = `${px(o.pady ?? 2)} ${px(o.padx ?? (d.t === 'Button' ? 10 : 2))}`;
      const an = ANC[o.anchor] || [0, 0];
      s.textAlign = o.justify || ['left', 'center', 'right'][an[0] + 1];
      if (/groove|ridge|solid|sunken|raised/.test(o.relief || '') && d.t !== 'Button') s.border = `${o.borderwidth || 1}px ${o.relief === 'solid' ? 'solid' : o.relief === 'sunken' ? 'inset' : o.relief === 'raised' ? 'outset' : o.relief} #999`;
      if (o.relief === 'flat') s.borderColor = 'transparent';
      if (d.t === 'Button') e.disabled = morta;
    } else if (p.in && d.t !== 'Scale') {
      p.tx.textContent = d.x;
      p.in.checked = d.v === true || d.v === 1;
      p.in.disabled = morta;
    } else if (/^(Entry|Spinbox|Combobox|Text)$/.test(d.t)) {
      const v = String(d.v ?? '');
      // Só troca o texto se o programa mudou: o que a pessoa acabou de digitar fica
      if (v !== (p.mandado ?? e.value)) e.value = v;
      p.mandado = v;
      e.disabled = morta;
      if (d.t === 'Text') (e.cols = o.width || 80), (e.rows = o.height || 24);
      else s.width = `calc(${o.width || 20}ch + 10px)`;
      if (d.t === 'Entry') e.type = o.show ? 'password' : 'text';
      if (d.t === 'Spinbox') (e.min = o.from ?? ''), (e.max = o.to ?? '');
      if (o.justify) s.textAlign = o.justify;
      if (p.ls) {
        const L = [].concat(o.values || []).map(String);
        if (p.ls.children.length !== L.length) troca(p.ls, L.map(x => h('option', { value: x })));
        if (!p.ls.isConnected) e.after(p.ls);
      }
    } else if (d.t === 'Listbox') {
      const [L, sel] = Array.isArray(d.v) && Array.isArray(d.v[0]) ? d.v : [d.v || [], []],
        a = JSON.stringify(L);
      if (a !== p.l) (p.l = a), troca(e, L.map(x => h('li', { role: 'option' }, x === '' ? '\u200b' : x)));
      [...e.children].forEach((x, i) => (x.classList.toggle('sel', (sel || []).includes(i)), x.setAttribute('aria-selected', (sel || []).includes(i))));
      s.width = `${o.width || 20}ch`;
      s.height = (o.height || 10) * 1.45 + 'em';
    } else if (d.t === 'Scale') {
      Object.assign(p.in, { min: Math.min(o.from, o.to), max: Math.max(o.from, o.to), step: o.resolution || 1, disabled: morta });
      if (document.activeElement !== p.in || !fila.length) p.in.value = d.v;
      p.tx.textContent = d.v;
      p.rt.textContent = o.label || '';
      p.rt.hidden = !o.label;
      e.classList.toggle('em-pe', o.orient === 'vertical');
      p.in.style.setProperty('--n', (+o.length || 130) + 'px');
    } else if (d.t === 'Canvas') pinta(p, d);
    else if (d.t === 'Progressbar') p.barra.style.width = Math.min(100, (100 * (+d.v || 0)) / (+o.maximum || 100)) + '%';
    return p;
  }
  // ===== Avisos e perguntas
  function caixa() {
    if (modal) modal.remove(), (modal = null);
    const a = pergunta || avisos[0];
    if (!a) return;
    const fecha = x => {
      if (pergunta) {
        pergunta = null;
        caixa();
        ocupada = true;
        responde(x).then(q => ((ocupada = false), vivo && (peças.clear(), mostra(q))), () => (ocupada = false));
      } else (avisos.shift(), caixa(), avisos.length || foca(), (ultimo = performance.now()));
    };
    const c = a.pergunta === 'texto' && h('input.tk-e', { 'aria-label': a.msg, autocomplete: 'off', spellcheck: 'false' });
    modal = h(
      'div.jan-fundo',
      { onkeydown: e => (e.stopPropagation(), e.key === 'Escape' ? fecha(a.pergunta === 'texto' ? '' : false) : e.key === 'Enter' && c && fecha(c.value)) },
      h('section.jan.aviso', { role: 'dialog', 'aria-modal': 'true', 'aria-label': a.titulo || 'Aviso' }, h('div.jan-b', {}, h('b', {}, a.titulo || 'Aviso')), h('div.jan-c', {}, h('p', {}, { info: 'ℹ️ ', alerta: '⚠️ ', erro: '⛔ ', pergunta: '❔ ' }[a.tipo] || '', a.msg), c, h('div.jan-o', {}, a.pergunta === 'simnao' ? [h('button.tk-b', { onclick: () => fecha('sim') }, 'Sim'), h('button.tk-b', { onclick: () => fecha('não') }, 'Não')] : a.pergunta ? [h('button.tk-b', { onclick: () => fecha(c.value) }, 'OK'), h('button.tk-b', { onclick: () => fecha('') }, 'Cancelar')] : h('button.tk-b', { onclick: () => fecha() }, 'OK'))))
    );
    el.append(modal);
    if (!quieta) (c || modal.querySelector('button')).focus({ preventScroll: true });
  }
  function foca() {
    if (quieta) return;
    const p = focoPy && peças.get(focoPy),
      alvo = p && p.el.isConnected && !/^(Tk|Toplevel|Canvas|Frame|Label)$/.test(p.t) ? p.el : el.querySelector('.jan:not(.aviso)');
    if (alvo && document.activeElement !== alvo) alvo.focus({ preventScroll: true });
  }
  function mostra(q, primeiro) {
    const J = q.jan;
    if (q.erro) {
      para();
      aoErro && aoErro(q);
    }
    if (!J) {
      if (q.pergunta) (pergunta = q.pergunta), caixa();
      else if (!q.erro) (para(), troca(el, h('p.fraco', {}, 'A janela foi fechada.')));
      return;
    }
    const W = J.j.map(d => atualiza(d).el);
    // só mexe no que mudou, para não perder o foco
    [...el.children].forEach(x => x !== modal && !W.includes(x) && x.remove());
    W.forEach(x => x.parentNode !== el && el.append(x));
    if (!J.j.length) troca(el, h('p.fraco', {}, 'A janela foi fechada.'));
    if (J.bipes && !quieta) bipe();
    if (J.foco && J.foco !== focoPy) (focoPy = J.foco), !primeiro && foca();
    if (J.avisos && J.avisos.length) avisos.push(...J.avisos);
    if (q.pergunta) pergunta = q.pergunta;
    if ((avisos.length || pergunta) && !modal) caixa();
    if (primeiro) ultimo = performance.now();
    if (!q.erro) tempo(J.espera);
  }
  const TECLAS = /^(F1|F5|F8|F11|Control|Shift|Alt|Meta|AltGraph)$/;
  el.addEventListener('keydown', e => {
    if (!e.target.closest('.jan') || TECLAS.test(e.key) || modal) return;
    const cx = e.target.matches('input:not([type=range]):not([type=checkbox]):not([type=radio]),textarea'),
      k = chave(e);
    if (e.key === 'Tab' && !e.ctrlKey) return;
    if (cx && e.key.length === 1 && !e.ctrlKey && !e.metaKey) return;
    if (cx && /^(BackSpace|Delete|Left|Right|Home|End|space|Up|Down|Control-[acvxz])$/.test(k)) return;
    if (cx && k === 'Return' && e.target.tagName === 'TEXTAREA') return;
    if (e.target.tagName === 'BUTTON' && (k === 'space' || k === 'Return')) return;
    e.preventDefault();
    e.stopPropagation();
    envia('tecla', k, e.key.length === 1 ? e.key : '');
  });
  el.addEventListener('keyup', e => e.target.closest('.jan') && !modal && !e.target.matches('input,textarea') && !TECLAS.test(e.key) && envia('solta', chave(e)));
  el.addEventListener('pointerdown', e => {
    const j = e.target.closest('.jan');
    if (j && !e.target.closest('button,input,textarea,ul,summary')) j.focus({ preventScroll: true });
  });
  function para() {
    vivo = false;
    clearTimeout(relogio);
  }
  return { el, mostra, para, foca };
}
