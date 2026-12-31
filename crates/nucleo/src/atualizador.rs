//! O único ponto do programa que usa a internet, e só quando alguém aperta o botão.
//!
//! 1. `procura` pergunta ao GitHub qual é a última versão.
//! 2. `baixa` traz o arquivo dela e confere a soma SHA-256 informada pelo GitHub.
//! 3. `instala` troca o executável (ou chama o instalador de pacotes do sistema).
//!
//! Os endereços são montados aqui: nenhum link da resposta é seguido.

use std::fs::{self, File};
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::time::{Duration, Instant};

use sha2::{Digest, Sha256};

const REPO: &str = "elias-rs/programaqui";
/// Página fixa, para quando a troca direta não for possível.
pub const PAGINA: &str = "https://github.com/elias-rs/programaqui/releases/latest";
/// Nenhum arquivo nosso passa de alguns megabytes.
const LIMITE: u64 = 80 * 1024 * 1024;

type Res<T> = Result<T, String>;

/// Como esta cópia do programa pode ser atualizada.
#[derive(serde::Serialize, Clone, Copy, Debug, PartialEq)]
#[serde(rename_all = "camelCase")]
pub enum Jeito {
    /// A pasta do programa aceita escrita: troca o executável.
    Troca,
    /// Instalado pelo .deb: o sistema pede a senha do administrador.
    Pacote,
    /// Instalado para todos, sem permissão: só pela página.
    Pagina,
}

#[derive(serde::Serialize, Debug, PartialEq)]
pub struct Situacao {
    pub nova: bool,
    pub versao: String,
    pub jeito: Jeito,
}

struct Fonte {
    api: String,
    arquivos: String,
    so_https: bool,
}

impl Fonte {
    fn github() -> Self {
        // Só na compilação de desenvolvimento, para testar sem publicar nada
        #[cfg(debug_assertions)]
        if let Ok(f) = std::env::var("PROGRAMAQUI_FONTE") {
            return Fonte {
                api: format!("{f}/latest"),
                arquivos: f,
                so_https: false,
            };
        }
        Fonte {
            api: format!("https://api.github.com/repos/{REPO}/releases/latest"),
            arquivos: format!("https://github.com/{REPO}/releases/download"),
            so_https: true,
        }
    }

    fn agente(&self, prazo: u64) -> ureq::Agent {
        ureq::Agent::config_builder()
            .https_only(self.so_https)
            .timeout_connect(Some(Duration::from_secs(12)))
            .timeout_global(Some(Duration::from_secs(prazo)))
            .user_agent("programaqui")
            .tls_config(
                ureq::tls::TlsConfig::builder()
                    .root_certs(ureq::tls::RootCerts::PlatformVerifier)
                    .build(),
            )
            .build()
            .into()
    }

    fn ultima(&self) -> Res<serde_json::Value> {
        let mut r = match self
            .agente(15)
            .get(&self.api)
            .header("Accept", "application/vnd.github+json")
            .call()
        {
            Ok(r) => r,
            Err(ureq::Error::StatusCode(404)) => {
                return Err("Ainda não há versão publicada.".into())
            }
            Err(ureq::Error::StatusCode(403 | 429)) => {
                return Err("O GitHub pediu para esperar um pouco. Tente mais tarde.".into())
            }
            Err(_) => return Err("Não foi possível consultar. Confira a internet.".into()),
        };
        let t = r
            .body_mut()
            .with_config()
            .limit(1024 * 1024)
            .read_to_string()
            .map_err(|_| "A resposta veio incompleta.")?;
        serde_json::from_str(&t).map_err(|_| "A resposta não foi entendida.".into())
    }
}

pub fn procura(atual: &str, exe: &Path) -> Res<Situacao> {
    let v = Fonte::github().ultima()?;
    compara(atual, v["tag_name"].as_str().unwrap_or(""), jeito(exe))
}

/// Baixa a última versão e a deixa pronta para uso. Devolve o número dela.
/// `anda` recebe de 0 a 100.
pub fn atualiza(atual: &str, exe: &Path, anda: impl FnMut(u8)) -> Res<String> {
    atualiza_de(&Fonte::github(), atual, exe, jeito(exe), anda)
}

fn atualiza_de(
    fonte: &Fonte,
    atual: &str,
    exe: &Path,
    jeito: Jeito,
    anda: impl FnMut(u8),
) -> Res<String> {
    let r = fonte.ultima()?;
    let s = compara(atual, r["tag_name"].as_str().unwrap_or(""), jeito)?;
    if !s.nova {
        return Err("Você já tem a versão mais nova.".into());
    }
    let nome =
        arquivo(&s.versao, jeito).ok_or("Neste computador, atualize pela página de download.")?;
    let soma = soma_de(&r, &nome)
        .ok_or("A versão nova ainda está sendo preparada. Tente de novo em alguns minutos.")?;

    // Pasta só deste usuário, apagada no fim
    let pasta = PastaTemporaria::nova()?;
    let baixado = pasta.0.join(&nome);
    baixa(
        fonte,
        &format!("{}/v{}/{nome}", fonte.arquivos, s.versao),
        &baixado,
        &soma,
        anda,
    )?;
    match jeito {
        Jeito::Pacote => instala_pacote(&baixado)?,
        _ => {
            let novo = desempacota(&baixado, &s.versao, &pasta.0)?;
            troca(exe, &novo, true)?;
            anota_versao(&s.versao);
        }
    }
    Ok(s.versao)
}

fn arquivo(versao: &str, jeito: Jeito) -> Option<String> {
    if !cfg!(target_arch = "x86_64") {
        return None;
    }
    match jeito {
        Jeito::Pagina => None,
        Jeito::Pacote => Some(format!("programaqui_{versao}_amd64.deb")),
        Jeito::Troca if cfg!(windows) => Some(format!("Programaqui-{versao}-Windows-avulso.exe")),
        Jeito::Troca => Some(format!("Programaqui-{versao}-Linux.tar.gz")),
    }
}

/// A soma SHA-256 que o GitHub calculou quando o arquivo foi publicado.
fn soma_de(r: &serde_json::Value, nome: &str) -> Option<String> {
    let a = r["assets"].as_array()?.iter().find(|a| a["name"] == nome)?;
    let s = a["digest"].as_str()?.strip_prefix("sha256:")?;
    (s.len() == 64 && s.bytes().all(|b| b.is_ascii_hexdigit())).then(|| s.to_ascii_lowercase())
}

fn baixa(fonte: &Fonte, de: &str, para: &Path, soma: &str, mut anda: impl FnMut(u8)) -> Res<()> {
    const CAIU: &str = "O download parou no meio. Confira a internet e tente de novo.";
    let r = fonte
        .agente(600)
        .get(de)
        .call()
        .map_err(|_| "Não foi possível baixar. Confira a internet e tente de novo.")?;
    let total = r.body().content_length().unwrap_or(0);
    if total > LIMITE {
        return Err("O arquivo tem um tamanho inesperado.".into());
    }
    let mut corpo = r.into_body().into_reader().take(LIMITE + 1);
    let mut f = File::create(para).map_err(sem_espaco)?;
    let (mut h, mut n, mut antes) = (Sha256::new(), 0u64, 0);
    let mut b = vec![0; 64 * 1024];
    loop {
        let k = corpo.read(&mut b).map_err(|_| CAIU)?;
        if k == 0 {
            break;
        }
        h.update(&b[..k]);
        f.write_all(&b[..k]).map_err(sem_espaco)?;
        n += k as u64;
        let p = (n * 100).checked_div(total).unwrap_or(0).min(100) as u8;
        if p != antes {
            antes = p;
            anda(p);
        }
    }
    f.sync_all().map_err(sem_espaco)?;
    if total > 0 && n < total {
        return Err(CAIU.into());
    }
    let feita: String = h.finalize().iter().map(|x| format!("{x:02x}")).collect();
    if feita != soma {
        return Err("O arquivo baixado não confere com o publicado. Nada foi trocado.".into());
    }
    Ok(())
}

fn sem_espaco(_: std::io::Error) -> String {
    "Não foi possível gravar o arquivo. Confira o espaço livre.".into()
}

/// No Windows, o arquivo já é o programa. No Linux, ele está dentro do .tar.gz.
fn desempacota(baixado: &Path, versao: &str, pasta: &Path) -> Res<PathBuf> {
    if cfg!(windows) {
        return Ok(baixado.to_owned());
    }
    let novo = pasta.join("programaqui");
    let ok = Command::new("tar")
        .arg("-xzOf")
        .arg(baixado)
        .arg(format!("programaqui-{versao}/programaqui"))
        .stdout(File::create(&novo).map_err(sem_espaco)?)
        .stderr(Stdio::null())
        .status()
        .is_ok_and(|s| s.success());
    if ok {
        Ok(novo)
    } else {
        Err("Não foi possível abrir o pacote baixado.".into())
    }
}

fn vizinho(exe: &Path, fim: &str) -> PathBuf {
    let mut n = exe.file_name().unwrap_or_default().to_owned();
    n.push(fim);
    exe.with_file_name(n)
}

/// Põe o programa novo no lugar do atual, mesmo com ele aberto. Se algo falhar, o atual continua lá.
fn troca(exe: &Path, novo: &Path, confere: bool) -> Res<()> {
    const FALHOU: &str = "Não foi possível trocar o programa. A versão atual continua funcionando.";
    // Copia para a mesma pasta, porque renomear só é imediato dentro do mesmo disco.
    // No Windows, só abre com o .exe no fim
    let pronto = vizinho(exe, if cfg!(windows) { ".nova.exe" } else { ".nova" });
    let desiste = |m: &str| {
        let _ = fs::remove_file(&pronto);
        Err(m.to_string())
    };
    if fs::copy(novo, &pronto).is_err() {
        return desiste(FALHOU);
    }
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        if fs::set_permissions(&pronto, fs::Permissions::from_mode(0o755)).is_err() {
            return desiste(FALHOU);
        }
    }
    if let Ok(f) = fs::OpenOptions::new().write(true).open(&pronto) {
        let _ = f.sync_all();
    }
    if confere && !abre_aqui(&pronto) {
        return desiste("A versão nova não abre neste computador. A atual continua funcionando.");
    }
    if cfg!(windows) {
        // O Windows não deixa apagar um programa aberto, mas deixa mudar o nome dele
        let velho = vizinho(exe, ".antiga");
        let _ = fs::remove_file(&velho);
        if fs::rename(exe, &velho).is_err() {
            return desiste(FALHOU);
        }
        if fs::rename(&pronto, exe).is_err() {
            let _ = fs::rename(&velho, exe);
            return desiste(FALHOU);
        }
        Ok(())
    } else if fs::rename(&pronto, exe).is_err() {
        desiste(FALHOU)
    } else {
        Ok(())
    }
}

/// Pede ao programa novo que apenas comece e termine: prova que ele roda neste sistema.
fn abre_aqui(programa: &Path) -> bool {
    let Ok(mut p) = Command::new(programa)
        .arg("--confere")
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn()
    else {
        return false;
    };
    let fim = Instant::now() + Duration::from_secs(30);
    while Instant::now() < fim {
        match p.try_wait() {
            Ok(Some(s)) => return s.success(),
            Ok(None) => std::thread::sleep(Duration::from_millis(60)),
            Err(_) => break,
        }
    }
    let _ = p.kill();
    let _ = p.wait();
    false
}

/// O sistema mostra a própria janela de senha; o programa nunca vê a senha do administrador.
fn instala_pacote(deb: &Path) -> Res<()> {
    let s = Command::new("pkexec")
        .args(["/usr/bin/dpkg", "-i"])
        .arg(deb)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .status()
        .map_err(|_| "Não foi possível pedir a senha do administrador.")?;
    match s.code() {
        Some(0) => Ok(()),
        Some(126 | 127) => Err("A atualização precisa da senha do administrador.".into()),
        _ => {
            Err("O sistema não conseguiu instalar o pacote. Tente pela página de download.".into())
        }
    }
}

/// Descobre como esta cópia foi instalada.
fn jeito(exe: &Path) -> Jeito {
    let teste = vizinho(exe, ".teste");
    if File::create(&teste).is_ok() {
        let _ = fs::remove_file(&teste);
        return Jeito::Troca;
    }
    let do_deb = cfg!(target_os = "linux")
        && Path::new("/usr/bin/pkexec").exists()
        && Path::new("/var/lib/dpkg/info/programaqui.list").exists()
        && exe == Path::new("/usr/bin/programaqui");
    if do_deb {
        Jeito::Pacote
    } else {
        Jeito::Pagina
    }
}

/// Apaga a versão anterior que a troca deixou para trás no Windows.
pub fn limpa(exe: &Path) {
    let _ = fs::remove_file(vizinho(exe, ".antiga"));
}

/// Atualiza o número que aparece em "Aplicativos instalados" do Windows.
#[cfg(windows)]
fn anota_versao(versao: &str) {
    use std::os::windows::process::CommandExt;
    const CHAVE: &str = r"HKCU\Software\Microsoft\Windows\CurrentVersion\Uninstall\{6B0B6C0E-3C1B-4F0D-9E57-0D3D11A6D1A7}_is1";
    let reg = |a: &[&str]| {
        Command::new("reg")
            .args(a)
            .creation_flags(0x0800_0000) // sem janela preta
            .stdout(Stdio::null())
            .stderr(Stdio::null())
            .status()
            .is_ok_and(|s| s.success())
    };
    if reg(&["query", CHAVE]) {
        reg(&["add", CHAVE, "/v", "DisplayVersion", "/d", versao, "/f"]);
    }
}
#[cfg(not(windows))]
fn anota_versao(_: &str) {}

struct PastaTemporaria(PathBuf);
impl PastaTemporaria {
    fn nova() -> Res<Self> {
        let mut b = [0; 8];
        getrandom::fill(&mut b).map_err(|e| e.to_string())?;
        let p = std::env::temp_dir().join(format!("programaqui-{:016x}", u64::from_ne_bytes(b)));
        #[cfg_attr(windows, allow(unused_mut))]
        let mut c = fs::DirBuilder::new();
        #[cfg(unix)]
        std::os::unix::fs::DirBuilderExt::mode(&mut c, 0o700);
        c.create(&p).map_err(sem_espaco)?;
        Ok(Self(p))
    }
}
impl Drop for PastaTemporaria {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.0);
    }
}

fn numeros(v: &str) -> Option<[u32; 3]> {
    let mut p = v.trim_start_matches('v').split('.').map(|x| x.parse().ok());
    let n = [p.next()??, p.next()??, p.next()??];
    p.next().is_none().then_some(n)
}

fn compara(atual: &str, outra: &str, jeito: Jeito) -> Res<Situacao> {
    let (a, o) = (
        numeros(atual).ok_or("Versão atual inválida.")?,
        numeros(outra).ok_or("A resposta não foi entendida.")?,
    );
    Ok(Situacao {
        nova: o > a,
        versao: format!("{}.{}.{}", o[0], o[1], o[2]),
        jeito,
    })
}

#[cfg(test)]
mod testes {
    use super::*;

    const J: Jeito = Jeito::Troca;

    #[test]
    fn compara_versoes_como_numeros() {
        assert!(compara("0.9.0", "v0.10.0", J).unwrap().nova);
        assert!(!compara("1.0.0", "v1.0.0", J).unwrap().nova);
        assert!(!compara("1.2.0", "v1.1.9", J).unwrap().nova);
        for ruim in ["", "v1", "v1.2.3.4", "<script>", "v1.2.x"] {
            assert!(compara("1.0.0", ruim, J).is_err());
        }
    }

    /// Um servidor pequeno, só para o teste: responde ao que estiver na lista e fecha.
    fn servidor(paginas: Vec<(String, Vec<u8>)>) -> Fonte {
        let l = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
        let base = format!("http://{}", l.local_addr().unwrap());
        std::thread::spawn(move || {
            for c in l.incoming() {
                let mut c = c.unwrap();
                let (mut p, mut b) = (Vec::new(), [0; 1024]);
                while !p.windows(4).any(|w| w == b"\r\n\r\n") {
                    let n = c.read(&mut b).unwrap();
                    if n == 0 {
                        break;
                    }
                    p.extend(&b[..n]);
                }
                let t = String::from_utf8_lossy(&p).into_owned();
                let alvo = t.split(' ').nth(1).unwrap_or("").to_owned();
                let (e, corpo) = match paginas.iter().find(|x| x.0 == alvo) {
                    Some(x) => ("200 OK", x.1.clone()),
                    None => ("404 Not Found", vec![]),
                };
                let _ = write!(
                    c,
                    "HTTP/1.1 {e}\r\nContent-Length: {}\r\nConnection: close\r\n\r\n",
                    corpo.len()
                );
                let _ = c.write_all(&corpo);
            }
        });
        Fonte {
            api: format!("{base}/latest"),
            arquivos: base,
            so_https: false,
        }
    }
    fn soma(b: &[u8]) -> String {
        Sha256::digest(b)
            .iter()
            .map(|x| format!("{x:02x}"))
            .collect()
    }
    fn resposta(nome: &str, soma: &str) -> Vec<u8> {
        serde_json::json!({"tag_name": "v9.0.0", "assets": [{"name": nome, "digest": format!("sha256:{soma}"), "browser_download_url": "http://malvado.example/x"}]})
            .to_string()
            .into_bytes()
    }

    #[test]
    fn baixa_e_recusa_arquivo_adulterado() {
        let d = tempfile::tempdir().unwrap();
        let bom = vec![7u8; 300_000];
        let f = servidor(vec![("/a".into(), bom.clone())]);
        let (de, para) = (format!("{}/a", f.arquivos), d.path().join("a"));
        let mut passos = vec![];
        baixa(&f, &de, &para, &soma(&bom), |p| passos.push(p)).unwrap();
        assert_eq!(fs::read(&para).unwrap(), bom);
        assert_eq!(passos.last(), Some(&100));
        assert!(baixa(&f, &de, &para, &soma(b"outro"), |_| ())
            .unwrap_err()
            .contains("não confere"));
    }

    #[test]
    fn adulterado_ou_incompleto_nao_troca_nada() {
        let d = tempfile::tempdir().unwrap();
        let exe = d.path().join("programaqui");
        fs::write(&exe, "antigo").unwrap();
        let nome = arquivo("9.0.0", J).unwrap();
        let caso = |r: Vec<u8>| {
            let f = servidor(vec![
                ("/latest".into(), r),
                (format!("/v9.0.0/{nome}"), b"virus".to_vec()),
            ]);
            atualiza_de(&f, "0.1.0", &exe, J, |_| ()).unwrap_err()
        };
        assert!(caso(resposta(&nome, &soma(b"certo"))).contains("não confere"));
        // Versão criada, arquivos ainda subindo
        assert!(caso(resposta("outra-coisa.txt", &soma(b"x"))).contains("preparada"));
        assert_eq!(fs::read(&exe).unwrap(), b"antigo");
        assert_eq!(fs::read_dir(d.path()).unwrap().count(), 1);
    }

    /// Chamado como outro processo pelo teste de baixo.
    #[test]
    #[ignore]
    fn fica_aberto() {
        std::thread::sleep(Duration::from_secs(20));
    }

    #[test]
    fn troca_o_programa_com_ele_aberto() {
        let d = tempfile::tempdir().unwrap();
        let exe = d.path().join(if cfg!(windows) {
            "programaqui.exe"
        } else {
            "programaqui"
        });
        fs::copy(std::env::current_exe().unwrap(), &exe).unwrap();
        // Logo após a cópia, o Linux pode dizer que o arquivo ainda está em uso por outro teste
        let mut p = (0..20)
            .find_map(|_| {
                Command::new(&exe)
                    .args(["--ignored", "--exact", "atualizador::testes::fica_aberto"])
                    .stdout(Stdio::null())
                    .spawn()
                    .map_err(|_| std::thread::sleep(Duration::from_millis(100)))
                    .ok()
            })
            .expect("o programa de teste abre");
        std::thread::sleep(Duration::from_millis(700));
        let novo = d.path().join("baixado");
        fs::write(&novo, "programa novo").unwrap();
        troca(&exe, &novo, false).unwrap();
        assert!(p.try_wait().unwrap().is_none(), "o aberto continua aberto");
        assert_eq!(fs::read(&exe).unwrap(), b"programa novo");
        p.kill().unwrap();
        p.wait().unwrap();
        std::thread::sleep(Duration::from_millis(300));
        limpa(&exe);
        assert!(!vizinho(&exe, ".antiga").exists());
    }

    #[test]
    fn programa_que_nao_abre_nao_entra() {
        let d = tempfile::tempdir().unwrap();
        let (exe, novo) = (d.path().join("programaqui"), d.path().join("ruim"));
        fs::write(&exe, "antigo").unwrap();
        fs::write(&novo, "isto não é um programa").unwrap();
        assert!(troca(&exe, &novo, true).is_err());
        assert_eq!(fs::read(&exe).unwrap(), b"antigo");
    }
}
