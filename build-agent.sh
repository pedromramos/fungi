#!/usr/bin/env bash
# Gera binários standalone + checksums assinados
# Uso: ./build-agent.sh [--sign]

set -e

VERSION=$(cat VERSION 2>/dev/null || echo "0.1.0")
DIST="dist/v$VERSION"
SIGN=false

[[ "$1" == "--sign" ]] && SIGN=true

echo "🍄 Build fungi-agent v$VERSION"
echo ""

# Verifica PyInstaller
if ! python3 -m PyInstaller --version &>/dev/null; then
  echo "→ Instalando PyInstaller..."
  pip install pyinstaller
fi

mkdir -p "$DIST"

# ── Build por plataforma ───────────────────────────────────────────────────────
build() {
  local GOOS="$1" ARCH="$2" OUTNAME="$3"
  echo "→ Buildando $OUTNAME..."

  python3 -m PyInstaller \
    --onefile \
    --name "$OUTNAME" \
    --distpath "$DIST" \
    --workpath /tmp/pyinstaller-work \
    --specpath /tmp/pyinstaller-spec \
    --hidden-import supabase \
    --hidden-import httpx \
    --hidden-import gotrue \
    --hidden-import postgrest \
    --hidden-import storage3 \
    --hidden-import realtime \
    fungi-agent.py \
    --clean -y > /dev/null 2>&1

  echo "   ✓ $DIST/$OUTNAME"
}

# Linux x64 (nativo, se estiver em Linux)
if [[ "$(uname -s)" == "Linux" ]]; then
  build linux amd64 "fungi-agent-linux-x64"
fi

# Mac arm64 (nativo, se estiver em Mac)
if [[ "$(uname -s)" == "Darwin" ]]; then
  build darwin arm64 "fungi-agent-mac-arm64"
fi

# ── Checksums ──────────────────────────────────────────────────────────────────
echo ""
echo "→ Gerando checksums..."

CHECKSUM_FILE="$DIST/checksums.sha256"
cd "$DIST"
sha256sum fungi-agent-* > checksums.sha256 2>/dev/null || \
  shasum -a 256 fungi-agent-* > checksums.sha256
cat checksums.sha256
cd - > /dev/null

# ── Assinatura GPG ─────────────────────────────────────────────────────────────
if $SIGN; then
  echo ""
  echo "→ Assinando checksums com GPG..."
  gpg --armor --detach-sign "$CHECKSUM_FILE"
  echo "   ✓ $CHECKSUM_FILE.asc"

  # Exporta chave pública (caso não exista)
  if [[ ! -f "fungi-pubkey.asc" ]]; then
    gpg --armor --export release@fungi.app > fungi-pubkey.asc
    echo "   ✓ fungi-pubkey.asc (chave pública)"
  fi
fi

echo ""
echo "✅ Build completo: $DIST/"
ls -lh "$DIST/"
echo ""
echo "Instruções de verificação para o usuário:"
echo "  gpg --import fungi-pubkey.asc"
echo "  gpg --verify $CHECKSUM_FILE.asc $CHECKSUM_FILE"
echo "  sha256sum -c $CHECKSUM_FILE"
