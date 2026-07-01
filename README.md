# ⚡ VisFlow — Visual IDE para Geração de Código

IDE visual que traduz um canvas de nós em código puro **React + Node.js**.

## Conceito

```
Canvas visual (nós/ações) → Motor de tradução → Código puro → Deploy na sua infra
```

Você monta seu app visualmente — páginas, formulários, tabelas, endpoints, auth —
e ao clicar em **Gerar Código**, o VisFlow escreve os arquivos reais do projeto.

## Stack

| Camada | Tecnologia |
|---|---|
| Desktop | Electron 28 |
| Canvas | React + ReactFlow |
| Estado | Zustand |
| IA (opcional) | OpenRouter (qualquer modelo) |
| Código gerado | React + Vite (frontend) + Node.js + Express + PostgreSQL (backend) |

## Tipos de Nós

| Categoria | Nós |
|---|---|
| **UI** | Página, Formulário, Lista, Botão |
| **Ação** | Buscar dados, Criar, Atualizar, Deletar |
| **Banco** | Tabela, Query, Relação |
| **API** | Endpoint, Webhook, API Externa |
| **Auth** | Login, Proteção de rota |
| **Lógica** | Condição, Loop |

## Instalação e execução

```bash
# 1. Instalar dependências
npm run install:all

# 2. Rodar em modo desenvolvimento
npm start
```

Isso inicia o Vite na porta 3000 e o Electron apontando para ele.

## Build para produção

```bash
npm run build
# Gera o instalador em /dist
```

## Estrutura do projeto

```
visflow/
├── src/
│   └── main/
│       ├── main.js        → Processo principal do Electron
│       └── preload.js     → Bridge segura para APIs nativas
└── renderer/
    └── src/
        ├── App.jsx                        → Canvas principal
        ├── store/useStore.js              → Estado global (Zustand)
        ├── utils/codeGenerator.js         → Motor de geração de código
        ├── components/
        │   ├── nodes/VisNode.jsx          → Componente de nó visual
        │   ├── panels/NodePalette.jsx     → Paleta lateral de nós
        │   ├── panels/PropertiesPanel.jsx → Painel de propriedades
        │   └── ui/
        │       ├── Topbar.jsx             → Barra superior
        │       └── SettingsPanel.jsx      → Config OpenRouter/modelo
        └── styles/global.css             → Design system
```

## Roadmap

- [x] Fase 1 — Canvas visual com nós e conexões
- [x] Fase 1 — Geração de código React + Node.js
- [x] Fase 1 — Salvar/abrir projetos (.vfp)
- [x] Fase 1 — Integração com OpenRouter
- [ ] Fase 2 — Geração assistida por IA (refinar código via LLM)
- [ ] Fase 2 — Preview ao vivo do app dentro do Electron
- [ ] Fase 3 — Suporte a mais backends (Supabase, Firebase, MongoDB)
- [ ] Fase 4 — Deploy automatizado (Docker, VPS, Railway)
