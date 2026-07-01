import { create } from 'zustand'
import { applyNodeChanges, applyEdgeChanges, addEdge } from 'reactflow'

// ─── Tipos de nó disponíveis ────────────────────────────────────────────────
export const NODE_TYPES_META = {
  // Frontend / UI
  ui_page:      { label: 'Página',       category: 'UI',      color: 'var(--node-ui)',     icon: '🖥️' },
  ui_form:      { label: 'Formulário',   category: 'UI',      color: 'var(--node-ui)',     icon: '📋' },
  ui_list:      { label: 'Lista',        category: 'UI',      color: 'var(--node-ui)',     icon: '📄' },
  ui_button:    { label: 'Botão',        category: 'UI',      color: 'var(--node-ui)',     icon: '🔘' },

  // Ações / lógica de negócio
  action_fetch:  { label: 'Buscar dados', category: 'Ação',   color: 'var(--node-action)', icon: '🔄' },
  action_create: { label: 'Criar registro',category: 'Ação',  color: 'var(--node-action)', icon: '✏️' },
  action_update: { label: 'Atualizar',   category: 'Ação',    color: 'var(--node-action)', icon: '💾' },
  action_delete: { label: 'Deletar',     category: 'Ação',    color: 'var(--node-action)', icon: '🗑️' },

  // Banco de dados
  db_table:     { label: 'Tabela',       category: 'Banco',   color: 'var(--node-db)',     icon: '🗃️' },
  db_query:     { label: 'Query',        category: 'Banco',   color: 'var(--node-db)',     icon: '🔍' },
  db_relation:  { label: 'Relação',      category: 'Banco',   color: 'var(--node-db)',     icon: '🔗' },

  // API / integrações
  api_endpoint: { label: 'Endpoint',     category: 'API',     color: 'var(--node-api)',    icon: '⚡' },
  api_webhook:  { label: 'Webhook',      category: 'API',     color: 'var(--node-api)',    icon: '📡' },
  api_external: { label: 'API Externa',  category: 'API',     color: 'var(--node-api)',    icon: '🌐' },

  // Autenticação
  auth_login:   { label: 'Login',        category: 'Auth',    color: 'var(--node-auth)',   icon: '🔐' },
  auth_guard:   { label: 'Proteção',     category: 'Auth',    color: 'var(--node-auth)',   icon: '🛡️' },

  // Lógica de fluxo
  logic_if:     { label: 'Condição',     category: 'Lógica',  color: 'var(--node-logic)',  icon: '⚙️' },
  logic_loop:   { label: 'Loop',         category: 'Lógica',  color: 'var(--node-logic)',  icon: '🔁' },
}

export const useStore = create((set, get) => ({
  // ── Canvas ─────────────────────────────────────────────────────────────────
  nodes: [],
  edges: [],
  selectedNode: null,

  onNodesChange: (changes) =>
    set((s) => ({ nodes: applyNodeChanges(changes, s.nodes) })),

  onEdgesChange: (changes) =>
    set((s) => ({ edges: applyEdgeChanges(changes, s.edges) })),

  onConnect: (connection) =>
    set((s) => ({ edges: addEdge({ ...connection, animated: false }, s.edges) })),

  addNode: (type, position) => {
    const meta = NODE_TYPES_META[type]
    if (!meta) return
    const id = `${type}_${Date.now()}`
    const newNode = {
      id,
      type: 'visNode',
      position,
      data: {
        type,
        label: meta.label,
        icon:  meta.icon,
        color: meta.color,
        category: meta.category,
        config: getDefaultConfig(type),
      },
    }
    set((s) => ({ nodes: [...s.nodes, newNode] }))
    return id
  },

  updateNodeConfig: (nodeId, config) =>
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, config: { ...n.data.config, ...config } } } : n
      ),
    })),

  updateNodeLabel: (nodeId, label) =>
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, label } } : n
      ),
    })),

  selectNode: (nodeId) =>
    set((s) => ({ selectedNode: s.nodes.find((n) => n.id === nodeId) || null })),

  deleteNode: (nodeId) =>
    set((s) => ({
      nodes: s.nodes.filter((n) => n.id !== nodeId),
      edges: s.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
      selectedNode: s.selectedNode?.id === nodeId ? null : s.selectedNode,
    })),

  // ── Projeto ────────────────────────────────────────────────────────────────
  projectName: 'Meu App',
  projectPath: null,
  openRouterKey: '',
  selectedModel: 'anthropic/claude-sonnet-4-6',

  setProjectName: (name) => set({ projectName: name }),
  setOpenRouterKey: (key) => set({ openRouterKey: key }),
  setSelectedModel: (model) => set({ selectedModel: model }),

  getProjectData: () => {
    const s = get()
    return {
      version: '0.1.0',
      name: s.projectName,
      nodes: s.nodes,
      edges: s.edges,
      openRouterKey: s.openRouterKey,
      selectedModel: s.selectedModel,
    }
  },

  loadProjectData: (data) =>
    set({
      nodes: data.nodes || [],
      edges: data.edges || [],
      projectName: data.name || 'Projeto',
      openRouterKey: data.openRouterKey || '',
      selectedModel: data.selectedModel || 'anthropic/claude-sonnet-4-6',
      selectedNode: null,
    }),

  // ── Geração de código ──────────────────────────────────────────────────────
  isGenerating: false,
  generatedCode: null,
  generationLog: [],

  setGenerating: (v) => set({ isGenerating: v }),
  setGeneratedCode: (code) => set({ generatedCode: code }),
  addLog: (msg) => set((s) => ({ generationLog: [...s.generationLog, { t: Date.now(), msg }] })),
  clearLog: () => set({ generationLog: [] }),
}))

// ─── Configs padrão por tipo de nó ──────────────────────────────────────────
function getDefaultConfig(type) {
  const defaults = {
    ui_page:      { route: '/', title: 'Página', protected: false },
    ui_form:      { fields: ['nome', 'email'], submitLabel: 'Enviar', action: '' },
    ui_list:      { source: '', columns: ['id', 'nome'], pagination: true },
    ui_button:    { label: 'Clique aqui', variant: 'primary', action: '' },
    action_fetch:  { endpoint: '', method: 'GET', params: {} },
    action_create: { endpoint: '', body: {} },
    action_update: { endpoint: '', method: 'PUT', body: {} },
    action_delete: { endpoint: '', method: 'DELETE', confirm: true },
    db_table:     { name: 'tabela', fields: [{ name: 'id', type: 'uuid', pk: true }, { name: 'created_at', type: 'timestamp' }] },
    db_query:     { table: '', operation: 'SELECT', filters: [], orderBy: '' },
    db_relation:  { type: 'hasMany', from: '', to: '', foreignKey: '' },
    api_endpoint: { path: '/api/', method: 'GET', auth: false, description: '' },
    api_webhook:  { event: '', url: '', secret: '' },
    api_external: { baseUrl: '', headers: {}, description: '' },
    auth_login:   { provider: 'local', fields: ['email', 'password'], jwt: true },
    auth_guard:   { roles: ['user'], redirect: '/login' },
    logic_if:     { condition: '', trueBranch: '', falseBranch: '' },
    logic_loop:   { source: '', variable: 'item', body: '' },
  }
  return defaults[type] || {}
}
