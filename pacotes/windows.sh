#!/bin/bash
# Monta o instalador e o executável avulso do Windows em entrega/. Rode no Git Bash, com o Inno Setup 6.
set -euo pipefail
cd "$(dirname "$0")/.."
source pacotes/sem-caminhos.sh
# Sem depender do pacote do Visual C++
export CARGO_ENCODED_RUSTFLAGS+=$'\x1f'"-Ctarget-feature=+crt-static"
cargo build --release --locked -p programaqui
V=$(sed -n 's/^version = "\(.*\)"/\1/p' Cargo.toml | head -1)
mkdir -p entrega
cp target/release/programaqui.exe "entrega/Programaqui-$V-Windows-avulso.exe"
ISCC=$(command -v ISCC || command -v iscc || echo "/c/Program Files (x86)/Inno Setup 6/ISCC.exe")
MSYS2_ARG_CONV_EXCL='*' "$ISCC" /Qp "/DVersao=$V" 'pacotes\windows.iss'
ls -la entrega
