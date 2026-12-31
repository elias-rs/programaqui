//! Entrega as telas que estão dentro do executável. Nada vem da internet.

use std::borrow::Cow;

use include_dir::{include_dir, Dir};
use wry::http::{header, Response, StatusCode};

static UI: Dir<'static> = include_dir!("$CARGO_MANIFEST_DIR/../../ui");

pub const ESQUEMA: &str = "programaqui";
#[cfg(windows)]
pub const INICIO: &str = "https://programaqui.localhost/index.html";
#[cfg(not(windows))]
pub const INICIO: &str = "programaqui://localhost/index.html";
#[cfg(windows)]
pub const FALTA: &str = "O Programaqui precisa do Microsoft Edge WebView2, que já vem no Windows 11 e na maioria dos computadores com Windows 10.";
#[cfg(not(windows))]
pub const FALTA: &str = "Confira se o pacote WebKitGTK 4.1 está instalado.";

/// Só código e imagens do próprio programa, sem nenhuma conexão para fora.
/// O estilo em linha é usado pelas telas para medidas e cores calculadas.
const REGRAS: &str = "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-src 'self'; font-src 'self'; connect-src 'self' ipc:; form-action 'none'; base-uri 'none'; frame-ancestors 'none'";

/// A caixa onde as páginas das lições de Web rodam: código livre, sem rede e sem acesso ao resto.
pub const CAIXA: &str = "caixa.html";
const REGRAS_CAIXA: &str = "sandbox allow-scripts allow-forms; default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; base-uri 'none'";

pub fn nossa(url: &str) -> bool {
    let base = INICIO.trim_end_matches("index.html");
    url.starts_with(base)
}

fn tipo(caminho: &str) -> &'static str {
    match caminho.rsplit('.').next().unwrap_or("") {
        "html" => "text/html; charset=utf-8",
        "js" => "text/javascript; charset=utf-8",
        "css" => "text/css; charset=utf-8",
        "webp" => "image/webp",
        "svg" => "image/svg+xml",
        "woff2" => "font/woff2",
        "mjs" => "text/javascript; charset=utf-8",
        "json" => "application/json",
        "wasm" => "application/wasm",
        "zip" => "application/zip",
        "ogg" => "audio/ogg",
        _ => "text/plain; charset=utf-8",
    }
}

pub fn entrega(caminho: &str) -> Response<Cow<'static, [u8]>> {
    let c = caminho.trim_start_matches('/');
    let (estado, tipo, corpo): (_, _, &'static [u8]) =
        match UI.get_file(if c.is_empty() { "index.html" } else { c }) {
            Some(f) => (StatusCode::OK, tipo(c), f.contents()),
            None => (StatusCode::NOT_FOUND, "text/plain; charset=utf-8", b""),
        };
    let mut r = Response::new(Cow::Borrowed(corpo));
    *r.status_mut() = estado;
    let h = r.headers_mut();
    h.insert(header::CONTENT_TYPE, header::HeaderValue::from_static(tipo));
    h.insert(
        header::CONTENT_SECURITY_POLICY,
        header::HeaderValue::from_static(if c == CAIXA { REGRAS_CAIXA } else { REGRAS }),
    );
    h.insert(
        header::X_CONTENT_TYPE_OPTIONS,
        header::HeaderValue::from_static("nosniff"),
    );
    r
}

/// Como `entrega`, com a chave desta abertura no lugar do arquivo vazio.
pub fn entrega_com(caminho: &str, chave: &str) -> Response<Cow<'static, [u8]>> {
    let mut r = entrega(caminho);
    if caminho.trim_start_matches('/') == "nucleo/chave.js" {
        *r.body_mut() = Cow::Owned(format!("export default '{chave}';\n").into_bytes());
    }
    r
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn entrega_so_o_que_existe() {
        assert_eq!(entrega("/index.html").status(), 200);
        assert_eq!(entrega("/").status(), 200);
        for c in ["/../Cargo.toml", "/nada.js", "/telas/../../Cargo.toml"] {
            assert_eq!(entrega(c).status(), 404, "{c}");
        }
    }

    #[test]
    fn so_o_proprio_endereco_vale() {
        assert!(nossa(INICIO));
        for u in [
            "https://example.com/",
            "file:///etc/passwd",
            "programaqui://outro/",
            "https://programaqui.localhost.example.com/",
            "about:blank",
        ] {
            assert!(!nossa(u), "{u}");
        }
    }

    /// A voz das aulas toca a partir da memória: sem `blob:` ela fica muda e nada avisa.
    #[test]
    fn as_regras_deixam_a_voz_tocar() {
        assert!(REGRAS.contains("media-src 'self' blob:;"));
        assert_eq!(
            entrega("/voz/dora/01-0.ogg").headers()[header::CONTENT_TYPE],
            "audio/ogg"
        );
    }

    /// A página de quem estuda não enxerga o programa nem a rede.
    #[test]
    fn a_caixa_fica_isolada() {
        let r = entrega("/caixa.html");
        let c = r.headers()["content-security-policy"].to_str().unwrap();
        assert!(c.starts_with("sandbox ") && c.contains("default-src 'none'"));
        assert!(!c.contains("allow-same-origin") && !c.contains("connect-src"));
    }

    /// As telas não podem depender de nada de fora.
    #[test]
    fn nenhuma_tela_aponta_para_a_internet() {
        fn anda(d: &Dir, f: &mut Vec<String>) {
            for a in d.files() {
                let n = a.path().display().to_string();
                // O Python vem pronto do Pyodide e cita endereços; a regra acima impede qualquer conexão
                if n.ends_with(".txt") || a.path().starts_with("py") || a.path().starts_with("doc")
                {
                    continue;
                }
                if let Some(t) = a.contents_utf8() {
                    // As lições de Git mostram endereços como texto; o Git de treino nunca se conecta
                    let t = [
                        "http://www.w3.org/",
                        "https://github.com",
                        "https://ana.github.io",
                        "https://exemplo.com",
                        "https://developer.mozilla.org/pt-BR/",
                        "https://sh.rustup.rs",
                        "'https://'",
                    ]
                    .iter()
                    .fold(t.to_string(), |t, e| t.replace(e, ""));
                    if t.contains("http://") || t.contains("https://") || t.contains("//cdn") {
                        f.push(n);
                    }
                }
            }
            d.dirs().for_each(|d| anda(d, f));
        }
        let mut f = vec![];
        anda(&UI, &mut f);
        assert!(f.is_empty(), "endereço externo em {f:?}");
    }
}
