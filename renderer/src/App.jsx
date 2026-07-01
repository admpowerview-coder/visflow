import React, { useCallback, useRef, useState } from 'react'
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
} from 'reactflow'
import 'reactflow/dist/style.css'

import { useStore } from './store/useStore.js'
import VisNode from './components/nodes/VisNode.jsx'
import NodePalette from './components/panels/NodePalette.jsx'
import PropertiesPanel from './components/panels/PropertiesPanel.jsx'
import Topbar from './components/ui/Topbar.jsx'
import SettingsPanel from './components/ui/SettingsPanel.jsx'

const nodeTypes = { visNode: VisNode }

export default function App() {
  const nodes          = useStore((s) => s.nodes)
  const edges          = useStore((s) => s.edges)
  const onNodesChange  = useStore((s) => s.onNodesChange)
  const onEdgesChange  = useStore((s) => s.onEdgesChange)
  const onConnect      = useStore((s) => s.onConnect)
  const addNode        = useStore((s) => s.addNode)
  const selectNode     = useStore((s) => s.selectNode)

  const [showSettings, setShowSettings] = useState(false)
  const reactFlowWrapper = useRef(null)
  const [rfInstance, setRfInstance] = useState(null)

  // ── Drag from palette ──────────────────────────────────────────────────────
  const onDragStart = useCallback((event, nodeType) => {
    event.dataTransfer.setData('application/visflow', nodeType)
    event.dataTransfer.effectAllowed = 'move'
  }, [])

  const onDragOver = useCallback((event) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback((event) => {
    event.preventDefault()
    const type = event.dataTransfer.getData('application/visflow')
    if (!type || !rfInstance) return

    const bounds = reactFlowWrapper.current.getBoundingClientRect()
    const position = rfInstance.screenToFlowPosition({
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
    })
    addNode(type, position)
  }, [rfInstance, addNode])

  const onNodeClick = useCallback((_, node) => {
    selectNode(node.id)
  }, [selectNode])

  const onPaneClick = useCallback(() => {
    selectNode(null)
  }, [selectNode])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <Topbar onOpenSettings={() => setShowSettings(true)} />

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Paleta de nós */}
        <NodePalette onDragStart={onDragStart} />

        {/* Canvas */}
        <div ref={reactFlowWrapper} style={{ flex: 1, position: 'relative' }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setRfInstance}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            fitView
            deleteKeyCode="Delete"
            snapToGrid
            snapGrid={[12, 12]}
            defaultEdgeOptions={{ animated: false, style: { stroke: 'var(--border-hi)', strokeWidth: 2 } }}
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={24}
              size={1.2}
              color="var(--border)"
            />
            <Controls />
            <MiniMap
              nodeColor={(n) => n.data?.color || 'var(--bg-3)'}
              maskColor="rgba(0,0,0,0.6)"
            />
          </ReactFlow>

          {/* Empty state */}
          {nodes.length === 0 && (
            <div style={emptyStyle}>
              <span style={{ fontSize: 48 }}>✦</span>
              <p style={{ color: 'var(--text-2)', fontSize: 15, marginTop: 12, fontWeight: 500 }}>
                Arraste nós da paleta para começar
              </p>
              <p style={{ color: 'var(--text-3)', fontSize: 12, marginTop: 6 }}>
                Construa seu app visualmente → gere código puro com um clique
              </p>
            </div>
          )}
        </div>

        {/* Propriedades */}
        <PropertiesPanel />
      </div>

      {/* Barra de status inferior */}
      <StatusBar onSettings={() => setShowSettings(true)} />

      {/* Modal de configurações */}
      {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} />}
    </div>
  )
}

function StatusBar({ onSettings }) {
  const generationLog = useStore((s) => s.generationLog)
  const openRouterKey = useStore((s) => s.openRouterKey)
  const selectedModel = useStore((s) => s.selectedModel)
  const lastLog = generationLog[generationLog.length - 1]

  return (
    <div style={statusStyle}>
      <span style={{ color: 'var(--text-3)' }}>
        {lastLog ? lastLog.msg : 'Pronto'}
      </span>
      <div style={{ flex: 1 }} />
      <button onClick={onSettings} style={settingsBtn} title="Configurações">
        <span style={{ color: openRouterKey ? 'var(--node-db)' : 'var(--node-auth)' }}>
          {openRouterKey ? '🟢' : '🔴'}
        </span>
        <span style={{ color: 'var(--text-3)', fontSize: 10, marginLeft: 4 }}>
          {openRouterKey ? selectedModel.split('/')[1] : 'Sem API key'}
        </span>
        <span style={{ color: 'var(--text-3)', marginLeft: 8 }}>⚙️</span>
      </button>
    </div>
  )
}

const emptyStyle = {
  position: 'absolute',
  inset: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  pointerEvents: 'none',
}

const statusStyle = {
  height: 28,
  display: 'flex',
  alignItems: 'center',
  padding: '0 16px',
  background: 'var(--bg-1)',
  borderTop: '1px solid var(--border)',
  flexShrink: 0,
  gap: 8,
  fontSize: 11,
}

const settingsBtn = {
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  padding: '2px 6px',
  borderRadius: 4,
}
