//! A janela do Programaqui. As telas (pasta `ui`) vão dentro do executável e aparecem no
//! componente web do próprio sistema: WebView2 no Windows e WebKitGTK no Linux.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod pedidos;
mod telas;
mod unico;

use std::path::{Path, PathBuf};
use std::sync::{mpsc, OnceLock};
use std::time::{Duration, Instant};

use tao::dpi::LogicalSize;
use tao::event::{Event, StartCause, WindowEvent};
use tao::event_loop::{ControlFlow, EventLoopBuilder};
use tao::window::{Fullscreen, Icon, WindowBuilder};
use wry::{NewWindowResponse, WebContext, WebViewBuilder};

/// O que o núcleo pede para a janela fazer.
pub enum Aviso {
    Responde(String),
    TelaCheia,
    Escala(f64),
    Fecha,
    /// Fecha e abre de novo, já na versão atualizada.
    Reinicia,
    /// Alguém abriu o programa de novo: esta janela vem para a frente.
    Mostra,
}

/// Onde este programa está. Guardado ao abrir, porque depois da atualização o sistema
/// passa a mostrar o arquivo antigo.
pub fn exe() -> &'static Path {
    static EXE: OnceLock<PathBuf> = OnceLock::new();
    EXE.get_or_init(|| std::env::current_exe().unwrap_or_default())
}

fn main() {
    // A versão atual chama a nova assim antes de trocar: se ela chega até aqui, ela roda neste sistema
    if std::env::args_os().nth(1).is_some_and(|a| a == "--confere") {
        return;
    }
    if let Err(e) = roda() {
        mostra_erro(&e);
        std::process::exit(1);
    }
}

fn pasta() -> Result<PathBuf, String> {
    // Para testes ou para levar os perfis em outro lugar
    if let Some(p) = std::env::var_os("PROGRAMAQUI_PASTA") {
        return Ok(p.into());
    }
    directories::ProjectDirs::from("", "", "Programaqui")
        .map(|d| d.data_local_dir().to_owned())
        .ok_or_else(|| "Não encontrei a pasta do usuário.".into())
}

fn roda() -> Result<(), String> {
    #[cfg(target_os = "linux")]
    if std::path::Path::new("/proc/driver/nvidia").exists()
        && std::env::var_os("WEBKIT_DISABLE_DMABUF_RENDERER").is_none()
    {
        // Com o driver da NVIDIA, algumas versões do WebKitGTK abrem a janela em branco
        std::env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1");
    }
    let pasta = pasta()?;
    let reinicio = std::env::args_os()
        .nth(1)
        .is_some_and(|a| a == unico::REINICIO);
    let Some(trava) = unico::entra(&pasta, reinicio) else {
        return Ok(());
    };
    programaqui_nucleo::atualizador::limpa(exe());
    let laco = EventLoopBuilder::<Aviso>::with_user_event().build();
    let janela = WindowBuilder::new()
        .with_title("Programaqui")
        .with_inner_size(LogicalSize::new(1280.0, 840.0))
        .with_min_inner_size(LogicalSize::new(760.0, 560.0))
        .with_window_icon(icone())
        .build(&laco)
        .map_err(|e| format!("Não foi possível abrir a janela: {e}"))?;

    let chave = programaqui_nucleo::linguagens::sorteia()?;
    let (chave_tela, chave_ouve) = (chave.clone(), chave.clone());
    let (envia, recebe) = mpsc::channel::<String>();
    let volta = laco.create_proxy();
    trava.escuta(laco.create_proxy());
    let p = pasta.clone();
    // Uma linha à parte: a conta da senha leva um instante e a tela não pode parar
    std::thread::Builder::new()
        .name("nucleo".into())
        .spawn(move || pedidos::atende(&p, recebe, volta))
        .map_err(|e| e.to_string())?;

    let mut contexto = WebContext::new(Some(pasta.join("janela")));
    #[allow(unused_mut)]
    let mut b = WebViewBuilder::new_with_web_context(&mut contexto)
        .with_custom_protocol(telas::ESQUEMA.into(), move |_, r| {
            telas::entrega_com(r.uri().path(), &chave_tela)
        })
        .with_url(telas::INICIO)
        .with_ipc_handler(move |r| {
            // Só as nossas telas falam com o núcleo: elas começam cada pedido com a chave
            let de = r.uri().to_string();
            if telas::nossa(&de) && !de.contains(telas::CAIXA) {
                if let Some(p) = r.into_body().strip_prefix(chave_ouve.as_str()) {
                    let _ = envia.send(p.to_owned());
                }
            }
        })
        .with_navigation_handler(|u| telas::nossa(&u))
        .with_new_window_req_handler(|_, _| NewWindowResponse::Deny)
        .with_download_started_handler(|_, _| false)
        .with_incognito(true)
        .with_devtools(cfg!(debug_assertions))
        .with_focused(true);
    #[cfg(windows)]
    {
        use wry::WebViewBuilderExtWindows;
        // Ctrl+P, F5 e outros ficam livres para o editor
        b = b
            .with_browser_accelerator_keys(false)
            .with_https_scheme(true);
    }
    #[cfg(not(target_os = "linux"))]
    let tela = b.build(&janela);
    #[cfg(target_os = "linux")]
    let tela = {
        use tao::platform::unix::WindowExtUnix;
        use wry::WebViewBuilderExtUnix;
        b.build_gtk(janela.default_vbox().ok_or("Janela sem área de desenho.")?)
    };
    let tela =
        tela.map_err(|e| format!("Não foi possível abrir as telas. {}\n\n{e}", telas::FALTA))?;

    let mut fechando: Option<Instant> = None;
    laco.run(move |evento, _, fluxo| {
        // A trava dura enquanto a janela existir
        let _ = &trava;
        *fluxo = fechando.map_or(ControlFlow::Wait, ControlFlow::WaitUntil);
        match evento {
            Event::WindowEvent { event: WindowEvent::CloseRequested, .. } => {
                // Dá um instante para o progresso ser gravado
                if fechando.is_some() || tela.evaluate_script(&format!("window.__fecha ? window.__fecha() : window.ipc.postMessage('{chave}{{\"id\":0,\"cmd\":\"fechar\",\"dados\":{{}}}}')")).is_err() {
                    *fluxo = ControlFlow::Exit;
                } else {
                    let t = Instant::now() + Duration::from_secs(3);
                    fechando = Some(t);
                    *fluxo = ControlFlow::WaitUntil(t);
                }
            }
            Event::NewEvents(StartCause::ResumeTimeReached { .. }) if fechando.is_some() => *fluxo = ControlFlow::Exit,
            Event::UserEvent(Aviso::Fecha) => *fluxo = ControlFlow::Exit,
            Event::UserEvent(Aviso::Reinicia) => {
                if std::process::Command::new(exe()).arg(unico::REINICIO).spawn().is_ok() {
                    *fluxo = ControlFlow::Exit;
                }
            }
            Event::UserEvent(Aviso::Mostra) => {
                janela.set_minimized(false);
                janela.set_visible(true);
                janela.set_focus();
            }
            Event::UserEvent(Aviso::TelaCheia) => janela.set_fullscreen(if janela.fullscreen().is_some() { None } else { Some(Fullscreen::Borderless(None)) }),
            Event::UserEvent(Aviso::Escala(z)) => {
                let _ = tela.zoom(z);
            }
            Event::UserEvent(Aviso::Responde(js)) => {
                let _ = tela.evaluate_script(&js);
            }
            _ => {}
        }
    });
}

fn icone() -> Option<Icon> {
    let i = image::load_from_memory(include_bytes!("../../../icones/programaqui-64.png"))
        .ok()?
        .into_rgba8();
    let (l, a) = i.dimensions();
    Icon::from_rgba(i.into_raw(), l, a).ok()
}

#[cfg(windows)]
fn mostra_erro(e: &str) {
    use windows_sys::Win32::UI::WindowsAndMessaging::{MessageBoxW, MB_ICONERROR, MB_OK};
    let w = |s: &str| s.encode_utf16().chain([0]).collect::<Vec<u16>>();
    let (t, m) = (w("Programaqui"), w(e));
    // SAFETY: os dois textos terminam em zero e vivem até a função voltar.
    unsafe {
        MessageBoxW(
            std::ptr::null_mut(),
            m.as_ptr(),
            t.as_ptr(),
            MB_OK | MB_ICONERROR,
        )
    };
}

#[cfg(not(windows))]
fn mostra_erro(e: &str) {
    eprintln!("Programaqui: {e}");
}
