#!/usr/bin/env bash
# Fungi Node Agent — instalador Linux/Mac
# Uso:
#   curl -fsSL fungi.app/install.sh | bash
#   curl -fsSL fungi.app/install.sh | bash -s -- --setup-code <CODE>

set -e

INSTALL_DIR="$HOME/.fungi"
AGENT_URL="https://fungi.app/releases/latest/fungi-agent-$(uname -s | tr '[:upper:]' '[:lower:]')-$(uname -m)"
SETUP_CODE=""

# Pega --setup-code se foi passado
while [[ $# -gt 0 ]]; do
  case "$1" in
    --setup-code) SETUP_CODE="$2"; shift 2 ;;
    *) shift ;;
  esac
done

echo ""
echo "🍄 Fungi Node Agent — Instalador"
echo "================================="
echo ""

# Verifica Python 3
if ! command -v python3 &>/dev/null; then
  echo "❌ Python 3 não encontrado. Instale em python.org"
  exit 1
fi

PYTHON=$(command -v python3)
echo "✓ Python: $($PYTHON --version)"

# Instala dependências
echo "→ Instalando dependências..."
$PYTHON -m pip install --quiet --upgrade supabase httpx

# Cria diretório
mkdir -p "$INSTALL_DIR"

# Baixa o agent
echo "→ Baixando fungi-agent..."
curl -fsSL "https://fungi.app/releases/latest/fungi-agent.py" -o "$INSTALL_DIR/fungi-agent.py"

# Cria wrapper executável
cat > "$INSTALL_DIR/fungi-agent" <<EOF
#!/usr/bin/env bash
exec $PYTHON "$INSTALL_DIR/fungi-agent.py" "\$@"
EOF
chmod +x "$INSTALL_DIR/fungi-agent"

# Symlink em /usr/local/bin se possível
if [ -w /usr/local/bin ]; then
  ln -sf "$INSTALL_DIR/fungi-agent" /usr/local/bin/fungi-agent
  echo "✓ Comando 'fungi-agent' disponível globalmente"
fi

echo ""
echo "✅ Instalado em $INSTALL_DIR"
echo ""

# Inicia com setup code ou wizard
if [ -n "$SETUP_CODE" ]; then
  echo "→ Configurando com setup code..."
  $PYTHON "$INSTALL_DIR/fungi-agent.py" --setup-code "$SETUP_CODE"
else
  echo "→ Iniciando configuração..."
  $PYTHON "$INSTALL_DIR/fungi-agent.py"
fi
