fn main() {
    println!("cargo:rerun-if-changed=../../ui");
    println!("cargo:rerun-if-changed=../../icones");
    // Vale também quando o executável do Windows é montado em outro sistema
    if std::env::var_os("CARGO_CFG_WINDOWS").is_some() {
        let mut r = winresource::WindowsResource::new();
        r.set_icon("../../icones/programaqui.ico")
            .set("ProductName", "Programaqui")
            .set("FileDescription", "Programaqui")
            .set("LegalCopyright", "Licença MIT");
        r.compile().expect("recursos do Windows");
    }
}
