//! Usado para conferir as lições: lê um pedido por linha, em JSON, e responde do mesmo jeito.
use programaqui_nucleo::linguagens::{confere, Ling, Oficina};
use serde_json::{json, Value};
use std::io::{BufRead, Write};
use std::sync::{Arc, Mutex};

type Falas = Arc<Mutex<Vec<(String, Option<bool>)>>>;

fn main() {
    let d = std::env::args().nth(1).map_or_else(
        || std::env::temp_dir().join("programaqui-oficina"),
        Into::into,
    );
    let o = Oficina::em(d);
    let falas: Falas = Arc::default();
    for l in std::io::stdin().lock().lines().map_while(Result::ok) {
        let p: Value = serde_json::from_str(&l).unwrap();
        let ling: Ling = serde_json::from_value(p["ling"].clone()).unwrap_or(Ling::Node);
        let lista: Vec<String> = serde_json::from_value(p["entradas"].clone()).unwrap_or_default();
        let r = match p["cmd"].as_str() {
            Some("confere") => json!(confere(ling)),
            Some("compila") => json!(o.compila(
                ling,
                p["cod"].as_str().unwrap_or(""),
                &serde_json::from_value::<Vec<_>>(p["extras"].clone()).unwrap_or_default()
            )),
            Some("abre") => {
                falas.lock().unwrap().clear();
                let f = Arc::clone(&falas);
                json!(o.abre(ling, 1, move |t, fim| f
                    .lock()
                    .unwrap()
                    .push((t.into(), fim))))
            }
            Some("ouve") => json!(std::mem::take(&mut *falas.lock().unwrap())),
            Some("responde") => json!(o.responde(p["texto"].as_str().unwrap_or(""))),
            Some("para") => json!(o.para()),
            _ => json!(o.executa(ling, &lista)),
        };
        println!("{r}");
        std::io::stdout().flush().unwrap();
    }
}
