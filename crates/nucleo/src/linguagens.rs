//! Compila e executa o código das lições com as linguagens instaladas no computador.
//! Só os programas desta lista são chamados, sempre com os mesmos argumentos, e só dentro
//! da pasta `oficina`. O código é o que a própria pessoa escreveu.

use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::process::{Child, ChildStdin, Command, Stdio};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Deserialize, PartialEq, Eq, Debug)]
#[serde(rename_all = "lowercase")]
pub enum Ling {
    Java,
    Kt,
    Cs,
    Swift,
    Rs,
    Node,
}

const LIMITE_SAIDA: usize = 200_000;
const COMPILA: Duration = Duration::from_secs(150);

#[derive(Serialize, Default)]
pub struct Saida {
    pub saida: String,
    pub erro: String,
    pub ok: bool,
    /// Passou do tempo e foi interrompido
    pub tempo: bool,
}

/// Uma senha de uso único, para o programa reconhecer as próprias telas
pub fn sorteia() -> Result<String, String> {
    let mut b = [0u8; 24];
    getrandom::fill(&mut b).map_err(|e| e.to_string())?;
    Ok(b.iter().map(|x| format!("{x:02x}")).collect())
}

#[derive(Serialize)]
pub struct Parte {
    pub nome: &'static str,
    /// A versão, ou nada se não foi encontrada
    pub versao: Option<String>,
}

fn casa() -> PathBuf {
    std::env::var_os(if cfg!(windows) { "USERPROFILE" } else { "HOME" })
        .map(PathBuf::from)
        .unwrap_or_default()
}

/// Onde procurar além do PATH: logo depois de instalar, o PATH deste programa ainda é o antigo.
fn lugares() -> Vec<PathBuf> {
    let c = casa();
    let mut v: Vec<PathBuf> = Vec::new();
    // Cada item: pasta onde olhar e o que vem depois de cada versão instalada
    let mut versoes: Vec<(PathBuf, &str)> = Vec::new();
    #[cfg(windows)]
    {
        let var = |n: &str| std::env::var_os(n).map(PathBuf::from).unwrap_or_default();
        let (pf, local) = (var("ProgramFiles"), var("LOCALAPPDATA"));
        v.extend([pf.join("dotnet"), pf.join("nodejs"), c.join(r".cargo\bin")]);
        v.extend([
            PathBuf::from(r"C:\kotlinc\bin"),
            c.join(r"kotlinc\bin"),
            c.join(r"Downloads\kotlinc\bin"),
            local.join(r"Programs\kotlinc\bin"),
        ]);
        versoes.extend([
            (pf.join("Eclipse Adoptium"), "bin"),
            (pf.join("Java"), "bin"),
            (pf.join("Microsoft"), "bin"),
            (local.join(r"Programs\Swift\Toolchains"), r"usr\bin"),
            (local.join(r"Programs\Swift\Runtimes"), r"usr\bin"),
        ]);
    }
    #[cfg(not(windows))]
    {
        v.extend(
            [
                ".cargo/bin",
                ".dotnet",
                ".sdkman/candidates/java/current/bin",
                ".sdkman/candidates/kotlin/current/bin",
                ".local/share/swiftly/bin",
                "kotlinc/bin",
                ".local/bin",
            ]
            .map(|p| c.join(p)),
        );
        v.extend(
            [
                "/usr/local/bin",
                "/usr/bin",
                "/snap/bin",
                "/usr/share/dotnet",
            ]
            .map(Into::into),
        );
        versoes.push((c.join(".nvm/versions/node"), "bin"));
    }
    for (p, fim) in versoes {
        let mut d: Vec<_> = std::fs::read_dir(p)
            .into_iter()
            .flatten()
            .flatten()
            .map(|e| e.path().join(fim))
            .filter(|p| p.is_dir())
            .collect();
        d.sort();
        v.extend(d.into_iter().rev());
    }
    v
}

fn acha(nome: &str) -> Option<PathBuf> {
    let nomes: Vec<String> = if cfg!(windows) {
        [".exe", ".bat", ".cmd"]
            .map(|f| format!("{nome}{f}"))
            .into()
    } else {
        vec![nome.into()]
    };
    std::env::var_os("PATH")
        .iter()
        .flat_map(std::env::split_paths)
        .filter(|p| p.is_absolute())
        .chain(lugares())
        .flat_map(|p| nomes.iter().map(move |n| p.join(n)))
        .find(|p| p.is_file())
}

fn comando(prog: &Path, args: &[&str], pasta: &Path) -> Command {
    let mut c = Command::new(prog);
    let caminhos = std::env::var_os("PATH")
        .iter()
        .flat_map(std::env::split_paths)
        .chain(lugares())
        .collect::<Vec<_>>();
    if let Ok(p) = std::env::join_paths(caminhos) {
        c.env("PATH", p);
    }
    // O kotlinc procura o Java por aqui
    if std::env::var_os("JAVA_HOME").is_none() {
        if let Some(j) = acha("javac").and_then(|j| j.canonicalize().ok()) {
            if let Some(h) = j.parent().and_then(Path::parent) {
                let h = h.to_string_lossy();
                c.env("JAVA_HOME", h.strip_prefix(r"\\?\").unwrap_or(&h));
            }
        }
    }
    c.args(args)
        .current_dir(pasta)
        .env_remove("JAVA_TOOL_OPTIONS")
        .env("DOTNET_CLI_TELEMETRY_OPTOUT", "1")
        .env("DOTNET_NOLOGO", "1")
        .env("DOTNET_CLI_UI_LANGUAGE", "pt-BR")
        .env("DOTNET_SKIP_FIRST_TIME_EXPERIENCE", "1")
        .env("NO_COLOR", "1")
        .env("SWIFT_BACKTRACE", "enable=no")
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        c.creation_flags(0x0800_0000); // sem abrir uma janela preta
    }
    c
}

fn junta(
    mut r: impl Read + Send + 'static,
    para: Arc<Mutex<Vec<u8>>>,
) -> std::thread::JoinHandle<()> {
    std::thread::spawn(move || {
        let mut b = [0; 4096];
        while let Ok(n) = r.read(&mut b) {
            if n == 0 {
                break;
            }
            let mut t = para.lock().unwrap();
            if t.len() < LIMITE_SAIDA {
                t.extend_from_slice(&b[..n]);
            }
        }
    })
}

/// Executa até o fim, com um limite de tempo e de texto.
fn ate_o_fim(mut c: Command, entrada: &str, limite: Duration) -> Result<Saida, String> {
    let mut f = c.spawn().map_err(|e| e.to_string())?;
    let (o, e) = (Arc::default(), Arc::default());
    let fios = [
        f.stdout.take().map(|r| junta(r, Arc::clone(&o))),
        f.stderr.take().map(|r| junta(r, Arc::clone(&e))),
    ];
    if let Some(mut i) = f.stdin.take() {
        let t = entrada.to_owned();
        std::thread::spawn(move || i.write_all(t.as_bytes()));
    }
    let ini = Instant::now();
    let mut r = Saida::default();
    loop {
        if let Some(s) = f.try_wait().map_err(|e| e.to_string())? {
            r.ok = s.success();
            break;
        }
        if ini.elapsed() > limite || o.lock().unwrap().len() >= LIMITE_SAIDA {
            let _ = f.kill();
            let _ = f.wait();
            r.tempo = true;
            break;
        }
        std::thread::sleep(Duration::from_millis(10));
    }
    // Se um processo neto segurar a saída aberta, não esperamos por ele
    let t = Instant::now();
    while t.elapsed() < Duration::from_secs(1) && fios.iter().flatten().any(|f| !f.is_finished()) {
        std::thread::sleep(Duration::from_millis(5));
    }
    r.saida = texto(&o.lock().unwrap());
    r.erro = texto(&e.lock().unwrap());
    Ok(r)
}

fn texto(b: &[u8]) -> String {
    let t = String::from_utf8_lossy(b).replace("\r\n", "\n");
    // Aviso do Java quando o computador tem opções próprias: não é da lição
    if t.contains("Picked up ") {
        t.split_inclusive('\n')
            .filter(|l| !(l.starts_with("Picked up ") && l.contains("_OPTIONS")))
            .collect()
    } else {
        t
    }
}

/// Os programas de cada linguagem e o que perguntar para saber a versão.
fn partes(l: Ling) -> &'static [(&'static str, &'static str, &'static str)] {
    match l {
        Ling::Java => &[("Java (JDK)", "javac", "-version")],
        Ling::Kt => &[
            ("Java (JDK)", "javac", "-version"),
            ("Kotlin", "kotlinc", "-version"),
        ],
        Ling::Cs => &[("SDK do .NET", "dotnet", "--version")],
        Ling::Swift => &[("Swift", "swiftc", "--version")],
        Ling::Rs => &[("Rust", "rustc", "--version")],
        Ling::Node => &[("Node.js", "node", "--version")],
    }
}

/// O que está instalado. O programa precisa responder: existir não basta.
pub fn confere(l: Ling) -> Vec<Parte> {
    let pasta = std::env::temp_dir();
    partes(l)
        .iter()
        .map(|&(nome, prog, arg)| Parte {
            nome,
            versao: acha(prog)
                .and_then(|p| {
                    ate_o_fim(comando(&p, &[arg], &pasta), "", Duration::from_secs(40)).ok()
                })
                .filter(|s| s.ok)
                .and_then(|s| {
                    let t = format!("{}\n{}", s.saida, s.erro);
                    t.lines()
                        .find(|l| l.chars().any(|c| c.is_ascii_digit()))
                        .map(|l| {
                            l.trim()
                                .trim_start_matches("info: ")
                                .chars()
                                .take(80)
                                .collect()
                        })
                }),
        })
        .collect()
}

/// O número do pedido, o processo e por onde ele ouve
type Vivo = (u64, Child, Option<ChildStdin>, Arc<Mutex<usize>>);

static TELAS_KT: include_dir::Dir =
    include_dir::include_dir!("$CARGO_MANIFEST_DIR/../../telas/compose");
const TELAS_SWIFT: &str = include_str!("../../../telas/Telas.swift");

fn tem_telas(l: Ling, cod: &str) -> bool {
    match l {
        Ling::Swift => cod.contains("import SwiftUI"),
        Ling::Kt => cod.contains("import androidx.compose"),
        _ => false,
    }
}

pub struct Oficina {
    raiz: PathBuf,
    /// O programa aberto agora, que conversa com a pessoa
    vivo: Arc<Mutex<Option<Vivo>>>,
}

const PROJETO: &str = r#"<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>netVERSAO.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>disable</Nullable>
    <InvariantGlobalization>true</InvariantGlobalization>
    <AssemblyName>programa</AssemblyName>
    <TreatWarningsAsErrors>false</TreatWarningsAsErrors>
    <WarningLevel>0</WarningLevel>
    <NuGetAudit>false</NuGetAudit>
    <UseAppHost>false</UseAppHost>
  </PropertyGroup>
</Project>
"#;
const SEM_REDE: &str =
    "<configuration><packageSources><clear /></packageSources></configuration>\n";
/// Deixa os acentos certos no Windows, sem mexer no código da pessoa
const ACENTOS: &str = "static class ProgramaquiAcentos { [System.Runtime.CompilerServices.ModuleInitializer] internal static void Liga() { var u = new System.Text.UTF8Encoding(false); System.Console.OutputEncoding = u; System.Console.InputEncoding = u; } }\n";

impl Oficina {
    pub fn em(raiz: PathBuf) -> Self {
        Self {
            raiz,
            vivo: Arc::default(),
        }
    }

    fn pasta(&self, l: Ling) -> PathBuf {
        self.raiz.join(format!("{l:?}").to_lowercase())
    }

    /// As peças de Compose, compiladas uma vez por versão do programa
    fn pecas_kt(&self) -> PathBuf {
        self.raiz
            .join("telas")
            .join(concat!("telas-", env!("CARGO_PKG_VERSION"), ".jar"))
    }

    fn principal(l: Ling) -> &'static str {
        match l {
            Ling::Java => "Main.java",
            Ling::Kt => "Main.kt",
            Ling::Cs => "Programa.cs",
            Ling::Swift => "main.swift",
            Ling::Rs => "main.rs",
            Ling::Node => "programa.mjs",
        }
    }

    /// Escreve os arquivos e compila. Devolve o que o compilador disse.
    pub fn compila(
        &self,
        l: Ling,
        cod: &str,
        extras: &[(String, String)],
    ) -> Result<Saida, String> {
        self.para();
        let p = self.pasta(l);
        let io = |e: std::io::Error| format!("Não consegui preparar a pasta: {e}");
        // Recomeça limpa. O que o .NET guarda em obj acelera a próxima vez
        if p.exists() {
            for e in std::fs::read_dir(&p).map_err(io)?.flatten() {
                let (c, n) = (e.path(), e.file_name());
                if n == "obj" {
                    continue;
                }
                let _ = if c.is_dir() {
                    std::fs::remove_dir_all(c)
                } else {
                    std::fs::remove_file(c)
                };
            }
        }
        std::fs::create_dir_all(p.join("saida")).map_err(io)?;
        for (n, t) in extras {
            let bom = !n.is_empty()
                && !n.starts_with('.')
                && n.len() < 60
                && n.chars()
                    .all(|c| c.is_ascii_alphanumeric() || "._-".contains(c));
            if !bom {
                return Err("Nome de arquivo inválido.".into());
            }
            std::fs::write(p.join(n), t).map_err(io)?;
        }
        let telas = tem_telas(l, cod);
        let junto;
        let cod = if l == Ling::Swift {
            // Na mesma linha, para os números das linhas não mudarem: as perguntas aparecem na hora
            junto = format!("import Foundation; setvbuf(stdout, nil, _IONBF, 0); {cod}")
                .replace("import SwiftUI", "");
            &junto
        } else {
            cod
        };
        std::fs::write(p.join(Self::principal(l)), cod).map_err(io)?;
        let falta = |n: &str| format!("falta:{n}");
        let prog = |n: &str| acha(n).ok_or_else(|| falta(n));
        // Telas de SwiftUI e de Compose usam as peças de treino que vêm com o programa
        let peca_kt = self.pecas_kt();
        if telas && l == Ling::Swift {
            std::fs::write(p.join("Telas.swift"), TELAS_SWIFT).map_err(io)?;
        }
        if telas && l == Ling::Kt {
            std::fs::write(p.join("telas"), "").map_err(io)?;
            if !peca_kt.is_file() {
                prog("javac")?;
                let d = self.raiz.join("telas");
                std::fs::create_dir_all(&d).map_err(io)?;
                let mut a = Vec::new();
                for f in TELAS_KT.files() {
                    let n = f.path().display().to_string();
                    std::fs::write(d.join(&n), f.contents()).map_err(io)?;
                    a.push(n);
                }
                let mut a: Vec<&str> = a.iter().map(String::as_str).collect();
                a.extend(["-nowarn", "-d", "novo.jar"]);
                let r = ate_o_fim(comando(&prog("kotlinc")?, &a, &d), "", COMPILA)?;
                if !r.ok {
                    return Ok(r);
                }
                std::fs::rename(d.join("novo.jar"), &peca_kt).map_err(io)?;
            }
        }
        let c = match l {
            Ling::Java => comando(
                &prog("javac")?,
                &["-encoding", "UTF-8", "-d", "saida", "Main.java"],
                &p,
            ),
            Ling::Kt => {
                prog("javac")?;
                let mut c = comando(
                    &prog("kotlinc")?,
                    &[
                        "Main.kt",
                        "-nowarn",
                        "-include-runtime",
                        "-d",
                        "saida/programa.jar",
                    ],
                    &p,
                );
                if telas {
                    c.arg("-cp").arg(&peca_kt);
                }
                c
            }
            Ling::Rs => comando(
                &prog("rustc")?,
                &[
                    "--edition",
                    "2021",
                    "-A",
                    "warnings",
                    "main.rs",
                    "-o",
                    "saida/programa.exe",
                ],
                &p,
            ),
            Ling::Swift => {
                let mut c = comando(
                    &prog("swiftc")?,
                    &[
                        "-suppress-warnings",
                        "main.swift",
                        "-o",
                        "saida/programa.exe",
                    ],
                    &p,
                );
                if telas {
                    c.arg("Telas.swift");
                }
                c
            }
            Ling::Cs => {
                let d = prog("dotnet")?;
                let v = ate_o_fim(comando(&d, &["--version"], &p), "", Duration::from_secs(30))?;
                let n: u32 = v
                    .saida
                    .trim()
                    .split('.')
                    .next()
                    .and_then(|n| n.parse().ok())
                    .ok_or_else(|| falta("dotnet"))?;
                std::fs::write(
                    p.join("programa.csproj"),
                    PROJETO.replace("VERSAO", &n.to_string()),
                )
                .map_err(io)?;
                std::fs::write(p.join("Acentos.cs"), ACENTOS).map_err(io)?;
                // Nenhuma lição usa pacotes: assim a compilação não procura a internet
                std::fs::write(p.join("nuget.config"), SEM_REDE).map_err(io)?;
                comando(
                    &d,
                    &[
                        "build",
                        "programa.csproj",
                        "-v",
                        "q",
                        "--nologo",
                        "-o",
                        "saida",
                    ],
                    &p,
                )
            }
            Ling::Node => {
                prog("node")?;
                return Ok(Saida {
                    ok: true,
                    ..Saida::default()
                });
            }
        };
        ate_o_fim(c, "", COMPILA)
    }

    fn pronto(&self, l: Ling) -> Result<Command, String> {
        let p = self.pasta(l);
        let prog = |n: &str| acha(n).ok_or_else(|| format!("falta:{n}"));
        const J: [&str; 6] = [
            "-Dfile.encoding=UTF-8",
            "-Dstdout.encoding=UTF-8",
            "-Dstderr.encoding=UTF-8",
            "-Dstdin.encoding=UTF-8",
            "-Duser.language=en",
            "-Xmx512m",
        ];
        let java = |fim: &[&str]| -> Result<Command, String> {
            Ok(comando(&prog("java")?, &[&J[..], fim].concat(), &p))
        };
        Ok(match l {
            Ling::Java => java(&["-cp", "saida", "Main"])?,
            Ling::Kt if p.join("telas").is_file() => {
                let mut c = java(&[])?;
                let v = [p.join("saida").join("programa.jar"), self.pecas_kt()];
                c.arg("-cp")
                    .arg(std::env::join_paths(v).map_err(|e| e.to_string())?)
                    .arg("MainKt");
                c
            }
            Ling::Kt => java(&["-jar", "saida/programa.jar"])?,
            Ling::Cs => comando(&prog("dotnet")?, &["saida/programa.dll"], &p),
            Ling::Node => comando(&prog("node")?, &["programa.mjs"], &p),
            Ling::Rs | Ling::Swift => comando(&p.join("saida").join("programa.exe"), &[], &p),
        })
    }

    /// Executa com as respostas já dadas. Usado na conferência das lições.
    pub fn executa(&self, l: Ling, entradas: &[String]) -> Result<Saida, String> {
        let e: String = entradas.iter().map(|x| format!("{x}\n")).collect();
        ate_o_fim(self.pronto(l)?, &e, Duration::from_secs(12))
    }

    /// Abre o programa para conversar com a pessoa. `diz` recebe cada pedaço de texto e, no fim, o resultado.
    pub fn abre(
        &self,
        l: Ling,
        n: u64,
        diz: impl Fn(&str, Option<bool>) + Send + Sync + 'static,
    ) -> Result<(), String> {
        self.para();
        let mut f = self.pronto(l)?.spawn().map_err(|e| e.to_string())?;
        let diz = Arc::new(diz);
        let total = Arc::new(Mutex::new(0usize));
        let mut fios = Vec::new();
        let canos: [Option<Box<dyn Read + Send>>; 2] = [
            f.stdout.take().map(|r| Box::new(r) as _),
            f.stderr.take().map(|r| Box::new(r) as _),
        ];
        for mut r in canos.into_iter().flatten() {
            let (diz, total) = (Arc::clone(&diz), Arc::clone(&total));
            fios.push(std::thread::spawn(move || {
                let (mut b, mut resto) = ([0; 4096], Vec::new());
                while let Ok(k) = r.read(&mut b) {
                    if k == 0 {
                        break;
                    }
                    let mut t = total.lock().unwrap();
                    *t += k;
                    if *t > LIMITE_SAIDA {
                        continue;
                    }
                    resto.extend_from_slice(&b[..k]);
                    // Um acento pode chegar partido em dois pedaços
                    let ate = match std::str::from_utf8(&resto) {
                        Ok(_) => resto.len(),
                        Err(e) if e.error_len().is_none() => e.valid_up_to(),
                        Err(_) => resto.len(),
                    };
                    let p: Vec<u8> = resto.drain(..ate).collect();
                    if !p.is_empty() {
                        diz(&texto(&p), None);
                    }
                }
            }));
        }
        let i = f.stdin.take();
        *self.vivo.lock().unwrap() = Some((n, f, i, Arc::clone(&total)));
        let vivo = Arc::clone(&self.vivo);
        std::thread::spawn(move || loop {
            std::thread::sleep(Duration::from_millis(15));
            let mut v = vivo.lock().unwrap();
            let Some((m, f, _, _)) = v.as_mut() else {
                return;
            };
            if *m != n {
                return;
            }
            let demais = *total.lock().unwrap() > LIMITE_SAIDA;
            if demais {
                let _ = f.kill();
            }
            if let Ok(Some(s)) = f.try_wait() {
                *v = None;
                drop(v);
                let t = Instant::now();
                while t.elapsed() < Duration::from_secs(1) && fios.iter().any(|f| !f.is_finished())
                {
                    std::thread::sleep(Duration::from_millis(5));
                }
                if demais {
                    diz("\n[texto demais: o programa foi interrompido]", None);
                }
                diz("", Some(s.success()));
                return;
            }
        });
        Ok(())
    }

    pub fn responde(&self, t: &str) {
        if let Some((_, _, Some(i), total)) = self.vivo.lock().unwrap().as_mut() {
            // O limite de texto vale para cada resposta: uma tela redesenhada muitas vezes não é um laço sem fim
            *total.lock().unwrap() = 0;
            let _ = i.write_all(format!("{t}\n").as_bytes());
            let _ = i.flush();
        }
    }

    pub fn para(&self) {
        if let Some((_, mut f, _, _)) = self.vivo.lock().unwrap().take() {
            let _ = f.kill();
            let _ = f.wait();
        }
    }
}

impl Drop for Oficina {
    fn drop(&mut self) {
        self.para();
    }
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn recusa_arquivo_fora_da_pasta() {
        let d = tempfile::tempdir().unwrap();
        let o = Oficina::em(d.path().join("oficina"));
        for n in [
            "../fora.txt",
            "a/b.txt",
            r"a\b.txt",
            ".escondido",
            "/etc/x",
            "",
        ] {
            let ruim = o.compila(Ling::Node, "", &[(n.into(), String::new())]);
            assert!(ruim.is_err(), "{n}");
        }
        assert!(!d.path().join("fora.txt").exists());
    }

    #[test]
    fn so_conhece_as_linguagens_da_lista() {
        assert!(serde_json::from_str::<Ling>("\"java\"").is_ok());
        assert!(serde_json::from_str::<Ling>("\"bash\"").is_err());
    }
}
