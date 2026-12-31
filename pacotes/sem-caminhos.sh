# Use com "source". O Rust grava no executável o caminho dos arquivos-fonte, e com
# ele o nome do usuário do computador. Isto troca esses caminhos por outros neutros.
if command -v cygpath > /dev/null; then casa=$(cygpath -w "$HOME"); raiz=$(cygpath -w "$PWD"); else casa=$HOME; raiz=$PWD; fi
CARGO_ENCODED_RUSTFLAGS="--remap-path-prefix=$casa=casa"$'\x1f'"--remap-path-prefix=$raiz=programaqui"
if [ -n "${CARGO_TARGET_DIR:-}" ]; then CARGO_ENCODED_RUSTFLAGS+=$'\x1f'"--remap-path-prefix=$CARGO_TARGET_DIR=target"; fi
export CARGO_ENCODED_RUSTFLAGS
