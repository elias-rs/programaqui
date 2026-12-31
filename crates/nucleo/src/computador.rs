//! O que o programa precisa saber do computador: se ele aguenta os efeitos e qual é o teclado.

/// Computador simples: até 2 núcleos ou menos de 3,5 GB de memória. Nele o visual Leve vem ligado.
pub fn fraco() -> bool {
    let nucleos = std::thread::available_parallelism().map_or(1, |n| n.get());
    nucleos <= 2 || memoria_mb().is_some_and(|m| m < 3500)
}

#[cfg(target_os = "linux")]
fn memoria_mb() -> Option<u64> {
    let s = std::fs::read_to_string("/proc/meminfo").ok()?;
    let kb: u64 = s
        .lines()
        .find(|l| l.starts_with("MemTotal:"))?
        .split_whitespace()
        .nth(1)?
        .parse()
        .ok()?;
    Some(kb / 1024)
}

#[cfg(windows)]
fn memoria_mb() -> Option<u64> {
    use windows_sys::Win32::System::SystemInformation::{GlobalMemoryStatusEx, MEMORYSTATUSEX};
    let mut m = MEMORYSTATUSEX {
        dwLength: std::mem::size_of::<MEMORYSTATUSEX>() as u32,
        ..Default::default()
    };
    // SAFETY: a estrutura é nossa e leva o próprio tamanho, como a função exige.
    (unsafe { GlobalMemoryStatusEx(&mut m) } != 0).then_some(m.ullTotalPhys / 1024 / 1024)
}

#[cfg(not(any(windows, target_os = "linux")))]
fn memoria_mb() -> Option<u64> {
    None
}

/// `abnt2`, `usint`, `us` ou `pt`. Sem certeza, supõe ABNT2, o mais comum no Brasil.
pub fn teclado() -> &'static str {
    do_sistema().unwrap_or("abnt2")
}

#[cfg(windows)]
fn do_sistema() -> Option<&'static str> {
    use windows_sys::Win32::UI::Input::KeyboardAndMouse::GetKeyboardLayoutNameW;
    let mut b = [0u16; 9];
    // SAFETY: a função escreve no máximo KL_NAMELENGTH (9) posições.
    if unsafe { GetKeyboardLayoutNameW(b.as_mut_ptr()) } == 0 {
        return None;
    }
    do_windows(&String::from_utf16_lossy(&b[..8]))
}

/// Identificadores de teclado do Windows (KLID).
#[cfg_attr(not(windows), allow(dead_code))]
fn do_windows(klid: &str) -> Option<&'static str> {
    match klid.to_ascii_uppercase().as_str() {
        "00010416" | "00000416" => Some("abnt2"),
        "00020409" => Some("usint"),
        "00000409" => Some("us"),
        "00000816" => Some("pt"),
        _ => None,
    }
}

#[cfg(target_os = "linux")]
fn do_sistema() -> Option<&'static str> {
    // O arquivo de sistema responde na hora e vale para X11 e Wayland; a sessão X pode ter outra escolha
    let roda = |c: &str, a: &[&str]| {
        std::process::Command::new(c)
            .args(a)
            .output()
            .ok()
            .filter(|o| o.status.success())
            .map(|o| String::from_utf8_lossy(&o.stdout).into_owned())
    };
    let gnome = || {
        roda(
            "gsettings",
            &["get", "org.gnome.desktop.input-sources", "mru-sources"],
        )
        .as_deref()
        .and_then(do_gnome)
    };
    let x11 = || {
        std::env::var_os("DISPLAY")
            .and_then(|_| roda("setxkbmap", &["-query"]))
            .as_deref()
            .and_then(do_xkb)
    };
    let arquivo = || {
        std::fs::read_to_string("/etc/default/keyboard")
            .ok()
            .as_deref()
            .and_then(do_xkb)
    };
    gnome().or_else(x11).or_else(arquivo)
}

#[cfg(not(any(windows, target_os = "linux")))]
fn do_sistema() -> Option<&'static str> {
    None
}

#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
fn escolhe(layout: &str, variante: &str) -> Option<&'static str> {
    match (layout, variante) {
        ("br", _) => Some("abnt2"),
        ("pt", _) => Some("pt"),
        ("us", v) if v.contains("intl") => Some("usint"),
        ("us", _) => Some("us"),
        _ => None,
    }
}

/// Aceita `layout: br` do setxkbmap e `XKBLAYOUT="br"` do Debian.
#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
fn do_xkb(texto: &str) -> Option<&'static str> {
    let acha = |nomes: [&str; 2]| {
        texto.lines().find_map(|l| {
            let (k, v) = l.split_once([':', '='])?;
            nomes.contains(&k.trim()).then(|| {
                v.trim()
                    .trim_matches('"')
                    .split(',')
                    .next()
                    .unwrap_or("")
                    .to_owned()
            })
        })
    };
    escolhe(
        &acha(["layout", "XKBLAYOUT"])?,
        &acha(["variant", "XKBVARIANT"]).unwrap_or_default(),
    )
}

/// Aceita `[('xkb', 'us+intl'), ('xkb', 'br')]`: o primeiro é o que está em uso.
#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
fn do_gnome(texto: &str) -> Option<&'static str> {
    let p = texto.split("('xkb', '").nth(1)?.split('\'').next()?;
    let (l, v) = p.split_once('+').unwrap_or((p, ""));
    escolhe(l, v)
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn reconhece_os_teclados() {
        assert_eq!(
            do_xkb("rules: evdev\nmodel: abnt2\nlayout: br\n"),
            Some("abnt2")
        );
        assert_eq!(
            do_xkb("XKBLAYOUT=\"us\"\nXKBVARIANT=\"intl\"\n"),
            Some("usint")
        );
        assert_eq!(do_xkb("layout:     us,br\nvariant:    ,\n"), Some("us"));
        assert_eq!(do_xkb("layout: jp"), None);
        assert_eq!(do_gnome("[('xkb', 'pt'), ('xkb', 'br')]"), Some("pt"));
        assert_eq!(do_gnome("[('xkb', 'us+alt-intl')]"), Some("usint"));
        assert_eq!(do_gnome("@a(ss) []"), None);
        assert_eq!(do_windows("00010416"), Some("abnt2"));
        assert_eq!(do_windows("0000040c"), None);
    }

    #[test]
    fn sempre_responde() {
        assert!(["abnt2", "usint", "us", "pt"].contains(&teclado()));
        let _ = fraco();
    }
}
