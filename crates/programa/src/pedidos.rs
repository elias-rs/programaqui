//! Os pedidos que as telas podem fazer. Tudo o que não está nesta lista é recusado.

use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::mpsc::Receiver;
use std::sync::Arc;

use programaqui_nucleo::linguagens::{self, Ling, Oficina};
use programaqui_nucleo::perfis::{Aberto, Perfis};
use programaqui_nucleo::{atualizador, computador};
use serde::Deserialize;
use serde_json::{json, Value};
use tao::event_loop::EventLoopProxy;

use crate::Aviso;

#[derive(Deserialize)]
struct Pedido {
    id: u64,
    #[serde(flatten)]
    acao: Acao,
}

#[derive(Deserialize)]
#[serde(tag = "cmd", content = "dados", rename_all = "camelCase")]
enum Acao {
    Inicio {},
    Criar {
        apelido: String,
        senha: String,
        modo: String,
    },
    Entrar {
        id: String,
        senha: String,
    },
    Recuperar {
        id: String,
        codigo: String,
        nova: String,
    },
    Apagar {
        id: String,
        senha: String,
    },
    Salvar {
        dados: Value,
    },
    Sair {},
    Aparencia {
        aparencia: Value,
    },
    Atualizar {},
    Instalar {},
    Reiniciar {},
    Pagina {},
    TelaCheia {},
    /// Tamanho da interface, em porcentagem
    Escala {
        valor: u16,
    },
    Fechar {},
    /// Quais programas de uma linguagem estão instalados
    Confere {
        ling: Ling,
    },
    /// Abre a página oficial de instalação
    Site {
        ling: Ling,
    },
    Compila {
        ling: Ling,
        cod: String,
        #[serde(default)]
        extras: Vec<(String, String)>,
    },
    /// Executa com as respostas já dadas
    Executa {
        ling: Ling,
        entradas: Vec<String>,
    },
    /// Executa conversando com a pessoa. O texto chega por `window.__programa`
    Abre {
        ling: Ling,
        n: u64,
    },
    Responde {
        texto: String,
    },
    Para {},
}

struct Nucleo {
    perfis: Result<Perfis, String>,
    aberto: Option<Aberto>,
    maquina: PathBuf,
    oficina: Arc<Oficina>,
}

const VERSAO: &str = env!("CARGO_PKG_VERSION");

impl Nucleo {
    fn faz(&mut self, a: Acao, volta: &EventLoopProxy<Aviso>) -> Result<Value, String> {
        let perfis = self.perfis.as_ref().map_err(Clone::clone)?;
        Ok(match a {
            Acao::Inicio {} => json!({
                "perfis": perfis.lista(),
                "fraco": computador::fraco(),
                "layout": computador::teclado(),
                "versao": VERSAO,
                "aparencia": std::fs::read(&self.maquina).ok().and_then(|b| serde_json::from_slice::<Value>(&b).ok()).filter(Value::is_object),
            }),
            Acao::Criar {
                apelido,
                senha,
                modo,
            } => {
                let (f, codigo) = perfis.cria(&apelido, &senha, &modo)?;
                json!({ "id": f.id, "codigo": codigo })
            }
            Acao::Entrar { id, senha } => {
                self.aberto = None;
                let (a, dados) = perfis.abre(&id, &senha)?;
                self.aberto = Some(a);
                json!({ "dados": dados })
            }
            Acao::Recuperar { id, codigo, nova } => {
                json!({ "codigo": perfis.recupera(&id, &codigo, &nova)? })
            }
            Acao::Apagar { id, senha } => {
                perfis.apaga(&id, &senha)?;
                if self.aberto.as_ref().is_some_and(|a| a.id() == id) {
                    self.aberto = None;
                }
                Value::Null
            }
            Acao::Salvar { dados } => {
                if let Some(a) = &self.aberto {
                    perfis.salva(a, &dados)?;
                }
                Value::Null
            }
            Acao::Sair {} => {
                self.aberto = None;
                Value::Null
            }
            // Cores e visual da tela de entrada: não identificam ninguém
            Acao::Aparencia { aparencia } => {
                let b = serde_json::to_vec(&aparencia).map_err(|e| e.to_string())?;
                if !aparencia.is_object() || b.len() > 4096 {
                    return Err("Aparência inválida.".into());
                }
                std::fs::write(&self.maquina, b).map_err(|e| e.to_string())?;
                Value::Null
            }
            Acao::Atualizar {} => serde_json::to_value(atualizador::procura(VERSAO, crate::exe())?)
                .map_err(|e| e.to_string())?,
            // Vai em uma linha à parte: veja `atende`
            Acao::Instalar {}
            | Acao::Confere { .. }
            | Acao::Compila { .. }
            | Acao::Executa { .. } => return Err("Pedido fora de hora.".into()),
            Acao::Abre { ling, n } => {
                let v = volta.clone();
                self.oficina.abre(ling, n, move |t, fim| {
                    let _ = v.send_event(Aviso::Responde(format!(
                        "window.__programa && window.__programa({})",
                        para_script(&json!([n, t, fim]))
                    )));
                })?;
                Value::Null
            }
            Acao::Responde { texto } => {
                self.oficina.responde(&texto);
                Value::Null
            }
            Acao::Para {} => {
                self.oficina.para();
                Value::Null
            }
            Acao::Site { ling } => {
                abre_no_navegador(site(ling))?;
                Value::Null
            }
            Acao::Reiniciar {} => {
                let _ = volta.send_event(Aviso::Reinicia);
                Value::Null
            }
            Acao::Pagina {} => {
                abre_no_navegador(atualizador::PAGINA)?;
                Value::Null
            }
            Acao::TelaCheia {} => {
                let _ = volta.send_event(Aviso::TelaCheia);
                Value::Null
            }
            Acao::Escala { valor } => {
                let _ = volta.send_event(Aviso::Escala(f64::from(valor.clamp(80, 150)) / 100.0));
                Value::Null
            }
            Acao::Fechar {} => {
                self.oficina.para();
                let _ = volta.send_event(Aviso::Fecha);
                Value::Null
            }
        })
    }
}

/// As páginas oficiais de instalação. Os endereços são fixos no programa.
const fn site(l: Ling) -> &'static str {
    match l {
        Ling::Java => "https://adoptium.net/pt-BR/temurin/releases/",
        Ling::Kt => "https://github.com/JetBrains/kotlin/releases/latest",
        Ling::Cs => "https://dotnet.microsoft.com/pt-br/download",
        Ling::Swift => "https://www.swift.org/install/",
        Ling::Rs => "https://rust-lang.org/tools/install/",
        Ling::Node => "https://nodejs.org/pt-br/download",
    }
}

/// Abre só as páginas fixas acima e a de versões, nunca um endereço vindo de fora.
fn abre_no_navegador(pagina: &'static str) -> Result<(), String> {
    #[cfg(windows)]
    {
        use windows_sys::Win32::UI::{Shell::ShellExecuteW, WindowsAndMessaging::SW_SHOWNORMAL};
        let w = |s: &str| s.encode_utf16().chain([0]).collect::<Vec<u16>>();
        let (o, u) = (w("open"), w(pagina));
        // SAFETY: textos terminados em zero que vivem até a função voltar; os outros ponteiros podem ser nulos.
        let r = unsafe {
            ShellExecuteW(
                std::ptr::null_mut(),
                o.as_ptr(),
                u.as_ptr(),
                std::ptr::null(),
                std::ptr::null(),
                SW_SHOWNORMAL,
            )
        };
        if r as usize > 32 {
            Ok(())
        } else {
            Err("Não foi possível abrir o navegador.".into())
        }
    }
    #[cfg(not(windows))]
    {
        std::process::Command::new("xdg-open")
            .arg(pagina)
            .spawn()
            .map(drop)
            .map_err(|_| "Não foi possível abrir o navegador.".into())
    }
}

/// Um texto JSON dentro de um script: os dois separadores de linha do Unicode e `<` vão escapados.
fn para_script(v: &Value) -> String {
    v.to_string()
        .replace('<', "\\u003c")
        .replace('\u{2028}', "\\u2028")
        .replace('\u{2029}', "\\u2029")
}

static INSTALANDO: AtomicBool = AtomicBool::new(false);

/// Baixa e troca o programa sem parar os outros pedidos. O andamento aparece na tela.
fn instala(id: u64, volta: EventLoopProxy<Aviso>) {
    if INSTALANDO.swap(true, Ordering::SeqCst) {
        responde(
            &volta,
            id,
            Err("A atualização já está em andamento.".into()),
        );
        return;
    }
    std::thread::spawn(move || {
        let r = atualizador::atualiza(VERSAO, crate::exe(), |p| {
            let _ = volta.send_event(Aviso::Responde(format!(
                "window.__andamento && window.__andamento({p})"
            )));
        });
        INSTALANDO.store(false, Ordering::SeqCst);
        responde(&volta, id, r.map(|v| json!({ "versao": v })));
    });
}

fn responde(volta: &EventLoopProxy<Aviso>, id: u64, r: Result<Value, String>) -> bool {
    let (ok, v) = match r {
        Ok(v) => (true, v),
        Err(e) => (false, Value::String(e)),
    };
    volta
        .send_event(Aviso::Responde(format!(
            "window.__resposta({id},{ok},{})",
            para_script(&v)
        )))
        .is_ok()
}

pub fn atende(pasta: &Path, pedidos: Receiver<String>, volta: EventLoopProxy<Aviso>) {
    let mut n = Nucleo {
        perfis: Perfis::em(pasta.join("perfis")),
        aberto: None,
        maquina: pasta.join("aparencia.json"),
        oficina: Arc::new(Oficina::em(pasta.join("oficina"))),
    };
    for t in pedidos {
        let Ok(p) = serde_json::from_str::<Pedido>(&t) else {
            continue;
        };
        if matches!(p.acao, Acao::Instalar {}) {
            instala(p.id, volta.clone());
            continue;
        }
        // Compilar demora: cada pedido desses vai em uma linha à parte
        if matches!(
            p.acao,
            Acao::Confere { .. } | Acao::Compila { .. } | Acao::Executa { .. }
        ) {
            let (o, v) = (Arc::clone(&n.oficina), volta.clone());
            std::thread::spawn(move || {
                let r = match p.acao {
                    Acao::Confere { ling } => serde_json::to_value(linguagens::confere(ling)),
                    Acao::Compila { ling, cod, extras } => match o.compila(ling, &cod, &extras) {
                        Ok(s) => serde_json::to_value(s),
                        Err(e) => return responde(&v, p.id, Err(e)),
                    },
                    Acao::Executa { ling, entradas } => match o.executa(ling, &entradas) {
                        Ok(s) => serde_json::to_value(s),
                        Err(e) => return responde(&v, p.id, Err(e)),
                    },
                    _ => return false,
                };
                responde(&v, p.id, r.map_err(|e| e.to_string()))
            });
            continue;
        }
        let r = n.faz(p.acao, &volta);
        if !responde(&volta, p.id, r) {
            break;
        }
    }
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn entende_os_pedidos_e_recusa_o_resto() {
        let le = |t: &str| serde_json::from_str::<Pedido>(t);
        assert!(le(r#"{"id":1,"cmd":"inicio","dados":{}}"#).is_ok());
        assert!(le(r#"{"id":2,"cmd":"telaCheia","dados":{}}"#).is_ok());
        assert!(le(r#"{"id":3,"cmd":"entrar","dados":{"id":"x","senha":"y"}}"#).is_ok());
        assert!(le(r#"{"id":4,"cmd":"compila","dados":{"ling":"rs","cod":""}}"#).is_ok());
        assert!(le(r#"{"id":4,"cmd":"compila","dados":{"ling":"sh","cod":""}}"#).is_err());
        assert!(le(r#"{"id":4,"cmd":"rodar","dados":{"programa":"calc"}}"#).is_err());
        assert!(le(r#"{"id":5,"cmd":"entrar","dados":{"id":"x"}}"#).is_err());
    }

    #[test]
    fn resposta_nao_escapa_do_script() {
        assert_eq!(
            para_script(&json!("</script>\u{2028}")),
            "\"\\u003c/script>\\u2028\""
        );
    }
}
