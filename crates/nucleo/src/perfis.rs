//! Perfis locais. Cada perfil é um arquivo com duas partes:
//!
//! * uma ficha aberta, só com o que a tela de entrada mostra (apelido e modo);
//! * o progresso, cifrado com uma chave sorteada na criação do perfil.
//!
//! Essa chave nunca é gravada às claras. Ela fica embrulhada duas vezes: com a senha
//! e com o código de recuperação, os dois passados pelo Argon2id. A senha e o código
//! não são guardados em lugar nenhum, então não há como mostrá-los de novo.

use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};

use argon2::{Algorithm, Argon2, Params, Version};
use base64::{engine::general_purpose::STANDARD as B64, Engine};
use chacha20poly1305::aead::{Aead, KeyInit, Payload};
use chacha20poly1305::{XChaCha20Poly1305, XNonce};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use zeroize::{Zeroize, ZeroizeOnDrop, Zeroizing};

const VERSAO: u8 = 1;
/// Mínimo recomendado pela OWASP para o Argon2id: 19 MiB, 2 passadas. Um computador antigo leva cerca de um segundo.
const MEMORIA_KIB: u32 = 19 * 1024;
const PASSADAS: u32 = 2;
const MAX_DADOS: usize = 4 * 1024 * 1024;
const MAX_PERFIS: usize = 500;
/// Letras do código de recuperação, sem as que se confundem no papel (0 e O, 1, I e L).
const LETRAS: &[u8; 31] = b"ABCDEFGHJKMNPQRSTUVWXYZ23456789";

pub type Res<T> = Result<T, String>;

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
pub struct Ficha {
    pub id: String,
    pub apelido: String,
    pub modo: String,
}

#[derive(Serialize, Deserialize)]
struct Cifrado {
    n: String,
    c: String,
}

#[derive(Serialize, Deserialize)]
struct Embrulho {
    sal: String,
    memoria: u32,
    passadas: u32,
    chave: Cifrado,
}

#[derive(Serialize, Deserialize)]
struct Arquivo {
    versao: u8,
    #[serde(flatten)]
    ficha: Ficha,
    senha: Embrulho,
    recuperacao: Embrulho,
    progresso: Cifrado,
}

#[derive(Clone, Zeroize, ZeroizeOnDrop)]
struct Chave([u8; 32]);

/// Um perfil aberto. A chave some da memória quando ele é fechado.
pub struct Aberto {
    id: String,
    chave: Chave,
}

impl Aberto {
    pub fn id(&self) -> &str {
        &self.id
    }
}

pub struct Perfis {
    pasta: PathBuf,
}

fn sorteia<const N: usize>() -> Res<[u8; N]> {
    let mut b = [0u8; N];
    getrandom::fill(&mut b).map_err(|_| "O sistema não forneceu números aleatórios seguros.")?;
    Ok(b)
}

fn deriva(segredo: &str, sal: &[u8], memoria: u32, passadas: u32) -> Res<Chave> {
    // Limites para um arquivo adulterado não travar o computador
    if !(8 * 1024..=256 * 1024).contains(&memoria) || !(1..=10).contains(&passadas) {
        return Err("O arquivo do perfil está danificado.".into());
    }
    let p = Params::new(memoria, passadas, 1, Some(32)).map_err(|e| e.to_string())?;
    let mut k = Chave([0; 32]);
    Argon2::new(Algorithm::Argon2id, Version::V0x13, p)
        .hash_password_into(segredo.as_bytes(), sal, &mut k.0)
        .map_err(|e| e.to_string())?;
    Ok(k)
}

fn cifra(chave: &Chave, dados: &[u8], rotulo: &str) -> Res<Cifrado> {
    let n = sorteia::<24>()?;
    let c = XChaCha20Poly1305::new((&chave.0).into())
        .encrypt(
            XNonce::from_slice(&n),
            Payload {
                msg: dados,
                aad: rotulo.as_bytes(),
            },
        )
        .map_err(|_| "Não foi possível cifrar os dados.")?;
    Ok(Cifrado {
        n: B64.encode(n),
        c: B64.encode(c),
    })
}

/// `None` quando a chave está errada ou o conteúdo foi alterado.
fn decifra(chave: &Chave, x: &Cifrado, rotulo: &str) -> Option<Zeroizing<Vec<u8>>> {
    let (n, c) = (B64.decode(&x.n).ok()?, B64.decode(&x.c).ok()?);
    if n.len() != 24 {
        return None;
    }
    XChaCha20Poly1305::new((&chave.0).into())
        .decrypt(
            XNonce::from_slice(&n),
            Payload {
                msg: &c,
                aad: rotulo.as_bytes(),
            },
        )
        .ok()
        .map(Zeroizing::new)
}

fn embrulha(segredo: &str, chave: &Chave, id: &str, tipo: &str) -> Res<Embrulho> {
    let sal = sorteia::<16>()?;
    let k = deriva(segredo, &sal, MEMORIA_KIB, PASSADAS)?;
    Ok(Embrulho {
        sal: B64.encode(sal),
        memoria: MEMORIA_KIB,
        passadas: PASSADAS,
        chave: cifra(&k, &chave.0, &rotulo(id, tipo))?,
    })
}

fn desembrulha(segredo: &str, e: &Embrulho, id: &str, tipo: &str) -> Res<Option<Chave>> {
    let sal = B64
        .decode(&e.sal)
        .map_err(|_| "O arquivo do perfil está danificado.")?;
    let k = deriva(segredo, &sal, e.memoria, e.passadas)?;
    Ok(decifra(&k, &e.chave, &rotulo(id, tipo))
        .and_then(|b| <[u8; 32]>::try_from(b.as_slice()).ok())
        .map(Chave))
}

fn rotulo(id: &str, tipo: &str) -> String {
    format!("programaqui/{VERSAO}/{tipo}/{id}")
}

/// 16 letras de um alfabeto de 31: quase 80 bits, em quatro grupos fáceis de copiar.
fn novo_codigo() -> Res<String> {
    let mut s = String::with_capacity(19);
    while s.len() < 19 {
        // O número 31 não tem letra; sorteia de novo para todas terem a mesma chance
        let Some(l) = LETRAS.get((sorteia::<1>()?[0] & 31) as usize) else {
            continue;
        };
        if matches!(s.len(), 4 | 9 | 14) {
            s.push('-');
        }
        s.push(*l as char);
    }
    Ok(s)
}

fn limpa_codigo(c: &str) -> String {
    c.chars()
        .filter(|c| c.is_ascii_alphanumeric())
        .collect::<String>()
        .to_ascii_uppercase()
}

fn confere_senha(s: &str) -> Res<()> {
    match s.chars().count() {
        0..=3 => Err("A senha precisa ter pelo menos 4 caracteres.".into()),
        4..=200 => Ok(()),
        _ => Err("A senha é longa demais.".into()),
    }
}

fn confere_modo(m: &str) -> Res<()> {
    if matches!(m, "basico" | "infantil" | "jovem") {
        Ok(())
    } else {
        Err("Modo desconhecido.".into())
    }
}

fn confere_id(id: &str) -> Res<()> {
    // O id vira nome de arquivo, então só aceita o formato que nós mesmos criamos
    if id.len() == 24 && id.bytes().all(|b| b.is_ascii_hexdigit()) {
        Ok(())
    } else {
        Err("Perfil inválido.".into())
    }
}

/// Grava em um arquivo ao lado e só então troca. Uma queda de energia não estraga o que já existia.
pub(crate) fn grava_inteiro(destino: &Path, dados: &[u8]) -> Res<()> {
    let erro = |e: std::io::Error| format!("Não foi possível gravar em disco: {e}");
    let novo = destino.with_extension("novo");
    let mut o = fs::OpenOptions::new();
    o.write(true).create(true).truncate(true);
    #[cfg(unix)]
    {
        use std::os::unix::fs::OpenOptionsExt;
        o.mode(0o600);
    }
    let mut f = o.open(&novo).map_err(erro)?;
    f.write_all(dados).map_err(erro)?;
    f.sync_all().map_err(erro)?;
    drop(f);
    fs::rename(&novo, destino).map_err(erro)
}

impl Perfis {
    pub fn em(pasta: impl Into<PathBuf>) -> Res<Self> {
        let pasta = pasta.into();
        fs::create_dir_all(&pasta)
            .map_err(|e| format!("Não foi possível criar a pasta dos perfis: {e}"))?;
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            let _ = fs::set_permissions(&pasta, fs::Permissions::from_mode(0o700));
        }
        Ok(Self { pasta })
    }

    fn caminho(&self, id: &str) -> Res<PathBuf> {
        confere_id(id)?;
        Ok(self.pasta.join(format!("{id}.perfil")))
    }

    fn le(&self, id: &str) -> Res<Arquivo> {
        let b = fs::read(self.caminho(id)?).map_err(|_| "Este perfil não existe mais.")?;
        let a: Arquivo =
            serde_json::from_slice(&b).map_err(|_| "O arquivo do perfil está danificado.")?;
        if a.versao > VERSAO {
            return Err("Este perfil foi criado por uma versão mais nova do Programaqui.".into());
        }
        if a.ficha.id != id {
            return Err("O arquivo do perfil está danificado.".into());
        }
        Ok(a)
    }

    fn escreve(&self, a: &Arquivo) -> Res<()> {
        grava_inteiro(
            &self.caminho(&a.ficha.id)?,
            &serde_json::to_vec(a).map_err(|e| e.to_string())?,
        )
    }

    /// Fichas em ordem alfabética. Arquivos que não dão para ler ficam de fora.
    pub fn lista(&self) -> Vec<Ficha> {
        let mut v: Vec<Ficha> = fs::read_dir(&self.pasta)
            .into_iter()
            .flatten()
            .flatten()
            .filter_map(|e| {
                Some(
                    e.path()
                        .file_name()?
                        .to_str()?
                        .strip_suffix(".perfil")?
                        .to_owned(),
                )
            })
            .filter_map(|id| self.le(&id).ok().map(|a| a.ficha))
            .collect();
        v.sort_by_key(|f| f.apelido.to_lowercase());
        v
    }

    /// Cria o perfil e devolve a ficha com o código de recuperação, que só existe neste momento.
    pub fn cria(&self, apelido: &str, senha: &str, modo: &str) -> Res<(Ficha, String)> {
        let apelido = apelido.trim();
        if apelido.is_empty()
            || apelido.chars().count() > 30
            || apelido.chars().any(char::is_control)
        {
            return Err("Escolha um apelido de até 30 letras.".into());
        }
        confere_senha(senha)?;
        confere_modo(modo)?;
        let l = self.lista();
        if l.iter()
            .any(|f| f.apelido.to_lowercase() == apelido.to_lowercase())
        {
            return Err("Já existe um perfil com esse apelido.".into());
        }
        if l.len() >= MAX_PERFIS {
            return Err("Este computador já tem perfis demais.".into());
        }
        let id: String = sorteia::<12>()?
            .iter()
            .map(|b| format!("{b:02x}"))
            .collect();
        let chave = Chave(sorteia::<32>()?);
        let codigo = novo_codigo()?;
        let ficha = Ficha {
            id: id.clone(),
            apelido: apelido.into(),
            modo: modo.into(),
        };
        self.escreve(&Arquivo {
            versao: VERSAO,
            ficha: ficha.clone(),
            senha: embrulha(senha, &chave, &id, "senha")?,
            recuperacao: embrulha(&limpa_codigo(&codigo), &chave, &id, "recuperacao")?,
            progresso: cifra(&chave, b"null", &rotulo(&id, "progresso"))?,
        })?;
        Ok((ficha, codigo))
    }

    pub fn abre(&self, id: &str, senha: &str) -> Res<(Aberto, Value)> {
        let a = self.le(id)?;
        let chave = desembrulha(senha, &a.senha, id, "senha")?.ok_or("Senha incorreta.")?;
        let b = decifra(&chave, &a.progresso, &rotulo(id, "progresso"))
            .ok_or("O progresso deste perfil está danificado.")?;
        let v =
            serde_json::from_slice(&b).map_err(|_| "O progresso deste perfil está danificado.")?;
        Ok((
            Aberto {
                id: id.into(),
                chave,
            },
            v,
        ))
    }

    pub fn salva(&self, p: &Aberto, dados: &Value) -> Res<()> {
        let b = Zeroizing::new(serde_json::to_vec(dados).map_err(|e| e.to_string())?);
        if b.len() > MAX_DADOS {
            return Err("O progresso ficou grande demais.".into());
        }
        let mut a = self.le(&p.id)?;
        a.progresso = cifra(&p.chave, &b, &rotulo(&p.id, "progresso"))?;
        self.escreve(&a)
    }

    /// Troca a senha usando o código. O código antigo deixa de valer e um novo é devolvido.
    pub fn recupera(&self, id: &str, codigo: &str, nova: &str) -> Res<String> {
        confere_senha(nova)?;
        let mut a = self.le(id)?;
        let chave = desembrulha(&limpa_codigo(codigo), &a.recuperacao, id, "recuperacao")?
            .ok_or("O código não confere.")?;
        let novo = novo_codigo()?;
        a.senha = embrulha(nova, &chave, id, "senha")?;
        a.recuperacao = embrulha(&limpa_codigo(&novo), &chave, id, "recuperacao")?;
        self.escreve(&a)?;
        Ok(novo)
    }

    pub fn apaga(&self, id: &str, senha: &str) -> Res<()> {
        self.abre(id, senha)?;
        fs::remove_file(self.caminho(id)?).map_err(|e| format!("Não foi possível apagar: {e}"))
    }
}

#[cfg(test)]
mod testes {
    use super::*;
    use serde_json::json;

    fn novo() -> (tempfile::TempDir, Perfis) {
        let t = tempfile::tempdir().unwrap();
        let p = Perfis::em(t.path()).unwrap();
        (t, p)
    }

    #[test]
    fn cria_salva_e_abre_de_novo() {
        let (_t, p) = novo();
        let (f, _) = p.cria(" Lia ", "sol4", "infantil").unwrap();
        assert_eq!(p.lista(), vec![f.clone()]);
        assert_eq!(f.apelido, "Lia");
        let (a, v) = p.abre(&f.id, "sol4").unwrap();
        assert!(v.is_null());
        p.salva(&a, &json!({"prog": {"1": 3}})).unwrap();
        assert_eq!(p.abre(&f.id, "sol4").unwrap().1["prog"]["1"], 3);
        assert_eq!(p.abre(&f.id, "sol5").err().unwrap(), "Senha incorreta.");
    }

    #[test]
    fn nada_sensivel_fica_legivel_no_disco() {
        let (t, p) = novo();
        let (f, codigo) = p.cria("Beto", "senha-secreta", "basico").unwrap();
        let (a, _) = p.abre(&f.id, "senha-secreta").unwrap();
        p.salva(&a, &json!({"marca": "tatu-bola"})).unwrap();
        let s = fs::read_to_string(t.path().join(format!("{}.perfil", f.id))).unwrap();
        for x in [
            "senha-secreta",
            "tatu-bola",
            codigo.as_str(),
            limpa_codigo(&codigo).as_str(),
        ] {
            assert!(!s.contains(x), "{x} apareceu no arquivo");
        }
        assert!(!s.contains(&B64.encode(a.chave.0)));
    }

    #[test]
    fn codigo_de_recuperacao_vale_uma_vez() {
        let (_t, p) = novo();
        let (f, c) = p.cria("Cida", "antiga", "basico").unwrap();
        let (a, _) = p.abre(&f.id, "antiga").unwrap();
        p.salva(&a, &json!([1, 2])).unwrap();
        assert_eq!(c.len(), 19);
        assert!(p.recupera(&f.id, "AAAA-AAAA-AAAA-AAAA", "nova").is_err());
        let c2 = p
            .recupera(&f.id, &c.to_lowercase().replace('-', " "), "nova")
            .unwrap();
        assert!(p.abre(&f.id, "antiga").is_err());
        assert_eq!(p.abre(&f.id, "nova").unwrap().1, json!([1, 2]));
        assert!(p.recupera(&f.id, &c, "outra").is_err());
        assert!(p.recupera(&f.id, &c2, "outra").is_ok());
    }

    #[test]
    fn arquivo_alterado_nao_abre() {
        let (t, p) = novo();
        let (f, _) = p.cria("Rui", "1234", "basico").unwrap();
        let (g, _) = p.cria("Ivo", "1234", "basico").unwrap();
        let cam = |id: &str| t.path().join(format!("{id}.perfil"));
        let mut a: Value = serde_json::from_slice(&fs::read(cam(&f.id)).unwrap()).unwrap();
        let b: Value = serde_json::from_slice(&fs::read(cam(&g.id)).unwrap()).unwrap();
        // progresso de um perfil colado em outro
        a["progresso"] = b["progresso"].clone();
        fs::write(cam(&f.id), a.to_string()).unwrap();
        assert!(p.abre(&f.id, "1234").is_err());
        fs::write(cam(&g.id), "{").unwrap();
        assert_eq!(p.lista().len(), 1);
    }

    #[test]
    fn recusa_entradas_ruins() {
        let (_t, p) = novo();
        assert!(p.cria("", "1234", "basico").is_err());
        assert!(p.cria("Ana", "123", "basico").is_err());
        assert!(p.cria("Ana", "1234", "admin").is_err());
        p.cria("Ana", "1234", "basico").unwrap();
        assert!(p.cria("ANA", "1234", "basico").is_err());
        for id in ["../../etc/passwd", "", "zz", "..\\..\\x"] {
            assert!(p.abre(id, "1234").is_err());
            assert!(p.apaga(id, "1234").is_err());
        }
    }

    #[test]
    fn so_apaga_com_a_senha() {
        let (_t, p) = novo();
        let (f, _) = p.cria("Eva", "1234", "basico").unwrap();
        assert!(p.apaga(&f.id, "0000").is_err());
        p.apaga(&f.id, "1234").unwrap();
        assert!(p.lista().is_empty());
    }
}
