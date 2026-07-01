#!/bin/bash
# VisFlow - Publicar nova versão
# Rode sempre que eu gerar código novo

set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}⚡ VisFlow — Publicando atualização${NC}"
echo ""

# Carrega token se existir
[ -f .env.local ] && export $(cat .env.local | xargs)

if [ -z "$GH_TOKEN" ]; then
  echo -e "${RED}❌ Token não encontrado.${NC}"
  echo "   Crie em https://github.com/settings/tokens/new (escopo: repo)"
  read -p "   Cole o token: " GH_TOKEN
  echo "GH_TOKEN=$GH_TOKEN" >> .env.local
fi

# Pega versão atual
CURRENT=$(node -p "require('./package.json').version")
echo "  Versão atual: v$CURRENT"

# Incrementa patch automaticamente
IFS='.' read -r MAJOR MINOR PATCH <<< "$CURRENT"
PATCH=$((PATCH + 1))
NEW_VERSION="$MAJOR.$MINOR.$PATCH"

read -p "  Nova versão [$NEW_VERSION]: " INPUT_VERSION
NEW_VERSION=${INPUT_VERSION:-$NEW_VERSION}

read -p "  Mensagem da versão (o que mudou): " RELEASE_MSG
RELEASE_MSG=${RELEASE_MSG:-"Melhorias e correções"}

echo ""
echo -e "${YELLOW}[1/4] Atualizando versão para v$NEW_VERSION...${NC}"

# Atualiza version no package.json
node -e "
const pkg = require('./package.json');
pkg.version = '$NEW_VERSION';
require('fs').writeFileSync('./package.json', JSON.stringify(pkg, null, 2) + '\n');
"
echo "✓ package.json atualizado"

echo -e "${YELLOW}[2/4] Commit e push para o GitHub...${NC}"
git add .
git commit -m "release: v$NEW_VERSION - $RELEASE_MSG"
git push origin main
echo "✓ Código enviado"

echo -e "${YELLOW}[3/4] Gerando build e publicando release...${NC}"
export GH_TOKEN=$GH_TOKEN
npm run release
echo "✓ Release publicada no GitHub"

echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "  ✅ v$NEW_VERSION publicada!"
echo -e "  📦 Release: ${BLUE}https://github.com/admpowerview-coder/visflow/releases${NC}"
echo ""
echo "  O app vai detectar a atualização automaticamente"
echo "  na próxima vez que for aberto. 🚀"
echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
