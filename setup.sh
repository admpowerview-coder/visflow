#!/bin/bash
# VisFlow - Setup inicial
# Rode este script UMA VEZ dentro da pasta visflow/

set -e

REPO="https://github.com/admpowerview-coder/visflow.git"
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}⚡ VisFlow — Setup inicial${NC}"
echo ""

# 1. Verifica dependências
echo -e "${YELLOW}[1/5] Verificando dependências...${NC}"
command -v node >/dev/null 2>&1 || { echo "❌ Node.js não encontrado. Instale em https://nodejs.org"; exit 1; }
command -v git  >/dev/null 2>&1 || { echo "❌ Git não encontrado. Instale em https://git-scm.com"; exit 1; }
echo "✓ Node $(node -v) | Git $(git --version | awk '{print $3}')"

# 2. Instala dependências
echo -e "${YELLOW}[2/5] Instalando dependências...${NC}"
npm install
cd renderer && npm install && cd ..
echo "✓ Dependências instaladas"

# 3. Inicializa git e sobe para o GitHub
echo -e "${YELLOW}[3/5] Subindo código para o GitHub...${NC}"
git init
git add .
git commit -m "feat: VisFlow v0.1.0 - Fase 1"
git branch -M main
git remote add origin $REPO 2>/dev/null || git remote set-url origin $REPO
git push -u origin main
echo "✓ Código no GitHub"

# 4. Instrução para token
echo ""
echo -e "${YELLOW}[4/5] Token do GitHub necessário para releases${NC}"
echo ""
echo "  Para publicar atualizações automáticas, você precisa de um"
echo "  Personal Access Token (PAT) do GitHub com permissão 'repo'."
echo ""
echo "  👉 Crie em: https://github.com/settings/tokens/new"
echo "     → Note: 'VisFlow Release Token'"
echo "     → Marque: ✅ repo (Full control)"
echo "     → Clique: Generate token"
echo "     → COPIE o token gerado (começa com ghp_...)"
echo ""
read -p "  Cole seu token aqui (ou Enter para pular): " GH_TOKEN

if [ ! -z "$GH_TOKEN" ]; then
  echo "GH_TOKEN=$GH_TOKEN" > .env.local
  echo "✓ Token salvo em .env.local (não vai para o Git)"
fi

# 5. Modo dev
echo ""
echo -e "${YELLOW}[5/5] Tudo pronto!${NC}"
echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo "  Para rodar o VisFlow agora:"
echo -e "  ${BLUE}npm start${NC}"
echo ""
echo "  Quando eu gerar uma nova versão, você roda:"
echo -e "  ${BLUE}./update.sh${NC}"
echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
