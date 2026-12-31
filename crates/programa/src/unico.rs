//! Uma janela só. Quem abre o programa de novo traz para a frente a janela que já existe.
//! A trava vale por pasta de dados e some sozinha quando o programa fecha, mesmo em uma queda.

use std::path::Path;
use std::time::{Duration, Instant};

use tao::event_loop::EventLoopProxy;

use crate::Aviso;

/// O programa que reabre depois de uma atualização espera o anterior terminar de fechar.
pub const REINICIO: &str = "--reinicio";

/// Devolve a trava, ou `None` quando já existe uma janela aberta (e ela já foi chamada).
pub fn entra(pasta: &Path, espera: bool) -> Option<Trava> {
    let fim = Instant::now() + Duration::from_secs(if espera { 10 } else { 0 });
    loop {
        if let Some(t) = Trava::pega(pasta) {
            return Some(t);
        }
        if Instant::now() >= fim {
            chama(pasta);
            return None;
        }
        std::thread::sleep(Duration::from_millis(100));
    }
}

#[cfg(not(windows))]
pub use linux::*;
#[cfg(windows)]
pub use windows::*;

#[cfg(not(windows))]
mod linux {
    use super::*;
    use std::fs::File;
    use std::os::unix::net::{UnixListener, UnixStream};
    use std::path::PathBuf;

    const PORTA: &str = "janela.sock";

    pub struct Trava {
        _arquivo: Option<File>,
        porta: PathBuf,
    }

    impl Trava {
        pub fn pega(pasta: &Path) -> Option<Self> {
            let porta = pasta.join(PORTA);
            let _ = std::fs::create_dir_all(pasta);
            // Pasta sem permissão de escrita: o erro aparece adiante, com explicação
            let Ok(f) = File::options()
                .create(true)
                .append(true)
                .open(pasta.join("janela.trava"))
            else {
                return Some(Self {
                    _arquivo: None,
                    porta,
                });
            };
            match f.try_lock() {
                Err(std::fs::TryLockError::WouldBlock) => None,
                _ => Some(Self {
                    _arquivo: Some(f),
                    porta,
                }),
            }
        }

        /// Escuta os pedidos de quem tentar abrir outra janela.
        pub fn escuta(&self, volta: EventLoopProxy<Aviso>) {
            let _ = std::fs::remove_file(&self.porta);
            let Ok(l) = UnixListener::bind(&self.porta) else {
                return;
            };
            std::thread::spawn(move || {
                for _ in l.incoming().flatten() {
                    if volta.send_event(Aviso::Mostra).is_err() {
                        break;
                    }
                }
            });
        }
    }

    pub fn chama(pasta: &Path) {
        let _ = UnixStream::connect(pasta.join(PORTA));
    }
}

#[cfg(windows)]
mod windows {
    use super::*;
    use windows_sys::Win32::Foundation::{
        CloseHandle, GetLastError, ERROR_ALREADY_EXISTS, HANDLE, WAIT_OBJECT_0,
    };
    use windows_sys::Win32::System::Threading::{
        CreateEventW, SetEvent, WaitForSingleObject, INFINITE,
    };
    use windows_sys::Win32::UI::WindowsAndMessaging::{AllowSetForegroundWindow, ASFW_ANY};

    /// Um sinal do Windows com nome próprio: existe enquanto houver uma janela aberta.
    pub struct Trava(HANDLE);

    fn nome(pasta: &Path) -> Vec<u16> {
        // FNV-1a: só para o nome caber e não mostrar o caminho
        let h = pasta
            .to_string_lossy()
            .to_lowercase()
            .bytes()
            .fold(0xcbf2_9ce4_8422_2325_u64, |h, b| {
                (h ^ u64::from(b)).wrapping_mul(0x0100_0000_01b3)
            });
        format!("Local\\Programaqui-{h:016x}")
            .encode_utf16()
            .chain([0])
            .collect()
    }

    /// Abre o sinal e diz se ele já existia.
    fn sinal(pasta: &Path) -> (HANDLE, bool) {
        let n = nome(pasta);
        // SAFETY: o nome termina em zero e vive até a chamada voltar; os outros valores são simples.
        unsafe {
            let h = CreateEventW(std::ptr::null(), 0, 0, n.as_ptr());
            (h, GetLastError() == ERROR_ALREADY_EXISTS)
        }
    }

    impl Trava {
        pub fn pega(pasta: &Path) -> Option<Self> {
            let (h, existia) = sinal(pasta);
            if existia {
                // SAFETY: `h` veio de CreateEventW e não é mais usado.
                unsafe { CloseHandle(h) };
                return None;
            }
            Some(Self(h))
        }

        /// Escuta os pedidos de quem tentar abrir outra janela.
        pub fn escuta(&self, volta: EventLoopProxy<Aviso>) {
            if self.0.is_null() {
                return;
            }
            let h = self.0 as usize;
            // SAFETY: a trava vive até o programa acabar, então o sinal continua válido.
            std::thread::spawn(move || unsafe {
                while WaitForSingleObject(h as HANDLE, INFINITE) == WAIT_OBJECT_0 {
                    if volta.send_event(Aviso::Mostra).is_err() {
                        break;
                    }
                }
            });
        }
    }

    pub fn chama(pasta: &Path) {
        let (h, _) = sinal(pasta);
        if !h.is_null() {
            // SAFETY: `h` veio de CreateEventW. A permissão deixa a outra janela vir para a frente.
            unsafe {
                AllowSetForegroundWindow(ASFW_ANY);
                SetEvent(h);
                CloseHandle(h);
            }
        }
    }
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn so_uma_trava_por_pasta() {
        let p = std::env::temp_dir().join(format!("programaqui-trava-{}", std::process::id()));
        let a = Trava::pega(&p);
        assert!(a.is_some());
        #[cfg(windows)]
        assert!(Trava::pega(&p).is_none());
        #[cfg(not(windows))]
        assert!(Trava::pega(&p).is_none());
        assert!(entra(&p, false).is_none());
        // Outra pasta de dados é outro programa
        assert!(Trava::pega(&p.with_extension("b")).is_some());
        let _ = std::fs::remove_dir_all(&p);
        let _ = std::fs::remove_dir_all(p.with_extension("b"));
    }
}
