#!/bin/bash
# Monta o .deb e o .tar.gz a partir de um executável já compilado para Linux.
# Uso: bash pacotes/linux.sh caminho/do/programaqui
set -euo pipefail
BIN=$(realpath "$1")
cd "$(dirname "$0")/.."
V=$(sed -n 's/^version = "\(.*\)"/\1/p' Cargo.toml | head -1)
# A versão mais nova da libc que o executável usa
LIBC=$(grep -ao 'GLIBC_2\.[0-9]*' "$BIN" | sort -Vu | tail -1 | cut -d_ -f2)
mkdir -p entrega; SAIDA=$(realpath entrega)
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT

D=$T/deb; mkdir -p "$D/DEBIAN" "$D/usr/bin" "$D/usr/share/doc/programaqui"
cp "$BIN" "$D/usr/bin/programaqui"; cp -r linux/share "$D/usr/"
cat LICENSE ui/fontes/LICENCA-*.txt ui/py/LICENCA.txt ui/voz/LICENCA.txt ui/doc/LICENCA.txt > "$D/usr/share/doc/programaqui/copyright"
cat > "$D/DEBIAN/control" <<C
Package: programaqui
Version: $V
Section: education
Priority: optional
Architecture: amd64
Depends: libc6 (>= $LIBC), libwebkit2gtk-4.1-0, libgtk-3-0t64 | libgtk-3-0
Recommends: xdg-utils, gstreamer1.0-plugins-base, gstreamer1.0-plugins-good
Installed-Size: $(du -sk "$D/usr" | cut -f1)
Maintainer: elias-rs <elias-rs@users.noreply.github.com>
Homepage: https://github.com/elias-rs/programaqui
Description: Programa para aprender a programar
 Lições de lógica e Python com aulas em voz, editor e jogos para crianças.
 Perfis locais com senha. Só usa a internet se alguém procurar atualização.
C
find "$D" -type d -exec chmod 755 {} +; find "$D" -type f -exec chmod 644 {} +; chmod 755 "$D/usr/bin/programaqui"
dpkg-deb --root-owner-group --build "$D" "$T/d.deb" > /dev/null
cp "$T/d.deb" "$SAIDA/programaqui_${V}_amd64.deb"

G=$T/programaqui-$V; mkdir -p "$G"
cp "$BIN" "$G/programaqui"; cp -r linux/share LICENSE "$G/"
cat > "$G/instalar.sh" <<'I'
#!/bin/bash
# Instala o Programaqui só para o seu usuário. Precisa do WebKitGTK 4.1 do sistema.
set -e
cd "$(dirname "$0")"
install -Dm755 programaqui ~/.local/bin/programaqui
mkdir -p ~/.local/share; cp -r share/. ~/.local/share/
sed -i "s|^Exec=programaqui|Exec=$HOME/.local/bin/programaqui|" ~/.local/share/applications/programaqui.desktop
PATH="$PATH:/sbin:/usr/sbin" ldconfig -p 2>/dev/null | grep -q 'libwebkit2gtk-4\.1\.so\.0' || echo "Falta o WebKitGTK 4.1. Instale com o gerenciador do seu sistema (Fedora: webkit2gtk4.1; Arch: webkit2gtk-4.1)."
echo "Pronto: procure por Programaqui no menu."
I
chmod 755 "$G/programaqui" "$G/instalar.sh"
tar -C "$T" --owner=0 --group=0 --numeric-owner -czf "$SAIDA/Programaqui-$V-Linux.tar.gz" "programaqui-$V"
ls -la "$SAIDA"
