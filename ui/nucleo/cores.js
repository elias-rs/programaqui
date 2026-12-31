// Colore código. Devolve pedaços de página, nunca HTML.
import { h } from './h.js';
const S = t => new Set(t.split(' ')),
  C = 'if else while for do switch case default break continue return true false null try catch finally throw new this class enum interface',
  CH = {
    py: S('False None True and as assert break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with se senão repita enquanto para cada vezes não ou e leia verdadeiro falso sempre'),
    java: S(C + ' public private protected static final void int double boolean char long float byte short var abstract extends implements super import package record sealed permits yield instanceof throws'),
    kt: S(C + ' fun val var when is in as object data open override abstract sealed private protected internal companion init constructor import package suspend until downTo step it super'),
    cs: S(C + ' public private protected internal static readonly const void int double bool char long float decimal string var object abstract virtual override sealed base using namespace record struct foreach in is as out ref get set init params when async await'),
    swift: S(C + ' func let var struct protocol extension guard defer in is as nil self Self init deinit static private public override mutating some any import throws rethrows async await where inout repeat fallthrough'),
    rs: S('as break const continue crate else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while dyn async await i32 u32 i64 u64 f64 f32 usize bool char str'),
    js: S(C + ' const let var function of in typeof instanceof undefined import export from as async await extends super static get set delete void yield')
  },
  FN = S('print input int float str len range abs max min sum round sorted list dict set tuple type enumerate zip open map filter bool any all mostre');
const PY = /(#.*)|([fFrRbB]?(?:"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?))|(\d+(?:\.\d+)?)|([\p{L}_][\p{L}\p{N}_]*)|(\s+|[^\s\p{L}\p{N}_#"']+)/gu,
  // Nas outras: // e /* */, aspas, crase no JavaScript, 'a no Rust
  CL = /(\/\/.*|\/\*[^]*?(?:\*\/|$))|([$@]*"(?:[^"\\\n]|\\.)*"?|`(?:[^`\\]|\\.)*`?|'(?:[^'\\\n]|\\.)*')|(\d+(?:\.\d+)?)|([\p{L}_$][\p{L}\p{N}_]*!?)|(\s+|[^\s\p{L}\p{N}_$"'`/@]+|[^])/gu,
  HT = /(<!--[^]*?(?:-->|$))|("[^"]*"?)|()(<\/?[a-zA-Z!][\w-]*|\/?>)|([\w-]+(?==)|\s+|[^<>"\s]+|[^])/gu,
  CS = /(\/\*[^]*?(?:\*\/|$))|("[^"]*"?|#[0-9a-fA-F]{3,8}\b)|(\d+(?:\.\d+)?(?:px|em|rem|%|vh|vw|fr|s|ms)?)|([\w-]+(?=\s*:[^{}]*(?:;|$|\n)))|(\s+|[\w-]+|[^])/gu;
export function pinta(t, l = 'py') {
  const o = [],
    R = l === 'py' ? PY : l === 'html' ? HT : l === 'css' ? CS : CL,
    K = CH[l];
  for (const m of t.matchAll(R)) {
    let c = m[1] ? 'coment' : m[2] ? 'txt' : m[3] ? 'num' : '';
    if (!c && m[4]) {
      if (!K) c = l === 'html' ? 'chave' : 'func';
      else if (K.has(m[4])) c = 'chave';
      else if ((l === 'py' && FN.has(m[4])) || /!$/.test(m[4]) || /^\s*\(/.test(t.slice(m.index + m[4].length, m.index + m[4].length + 9))) c = 'func';
    } else if (!c && l === 'html' && /^[\w-]+$/.test(m[5] || '') && t[m.index + m[5].length] === '=') c = 'func';
    o.push(c ? h('span', { cls: 'k-' + c }, m[0]) : m[0]);
  }
  return o;
}
