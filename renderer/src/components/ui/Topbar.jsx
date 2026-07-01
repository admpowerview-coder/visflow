import React, { useState } from 'react'
import { useStore } from '../../store/useStore.js'
import { generateCode } from '../../utils/codeGenerator.js'

const isElectron = typeof window !== 'undefined' && !!window.electron

export default function Topbar() {
  const projectName   = useStore((s) => s.projectName)
  const setProjectName= useStore((s) => s.setProjectName)
  const getProjectData= useStore((s) => s.getProjectData)
  const loadProjectData=useStore((s) => s.loadProjectData)
  const nodes         = useStore((s) => s.nodes)
  const edges         = useStore((s) => s.edges)
  const isGenerating  = useStore((s) => s.isGenerating)
  const setGenerating = useStore((s) => s.setGenerating)
  const addLog        = useStore((s) => s.addLog)
  const openRouterKey = useStore((s) => s.openRouterKey)
  const selectedModel = useStore((s) => s.selectedModel)

  const [editingName, setEditingName] = useState(false)
  const [status, setStatus] = useState(null)  // { type: 'ok'|'err', msg }

  const flash = (type, msg) => {
    setStatus({ type, msg })
    setTimeout(() => setStatus(null), 3000)
  }

  // ── Salvar projeto ─────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!isElectron) return flash('err', 'Salvar requer Electron')
    const result = await window.electron.project.save({ data: getProjectData() })
    result.ok ? flash('ok', 'Projeto salvo!') : flash('err', 'Erro ao salvar')
  }

  // ── Abrir projeto ──────────────────────────────────────────────────────────
  const handleOpen = async () => {
    if (!isElectron) return flash('err', 'Abrir requer Electron')
    const result = await window.electron.project.open()
    if (result.ok) { loadProjectData(result.data); flash('ok', 'Projeto carregado!') }
  }

  // ── Gerar código ───────────────────────────────────────────────────────────
  const handleGenerate = async () => {
    if (nodes.length === 0) return flash('err', 'Adicione nós ao canvas primeiro')
    setGenerating(true)
    addLog('Iniciando geração de código...')
    try {
      const files = generateCode(nodes, edges, projectName)
      addLog(`${Object.keys(files).length} arquivos gerados`)

      if (isElectron) {
        const result = await window.electron.code.export({ files })
        result.ok
          ? flash('ok', `Código exportado para: ${result.outputPath}`)
          : flash('err', 'Exportação cancelada')
      } else {
        // Modo web: mostra resumo
        flash('ok', `${Object.keys(files).length} arquivos prontos para export`)
      }
    } catch (err) {
      flash('err', err.message)
    } finally {
      setGenerating(false)
      addLog('Concluído.')
    }
  }

  return (
    <header style={styles.bar}>
      {/* Drag region (Electron) */}
      <div style={styles.drag} />

      {/* Logo */}
      <div style={styles.logo}>
        <span style={{ fontSize: 18 }}>⚡</span>
        <span style={styles.logoText}>VisFlow</span>
      </div>

      <div style={styles.divider} />

      {/* Nome do projeto */}
      {editingName ? (
        <input
          autoFocus
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          onBlur={() => setEditingName(false)}
          onKeyDown={(e) => e.key === 'Enter' && setEditingName(false)}
          style={styles.nameInput}
        />
      ) : (
        <button style={styles.nameBtn} onClick={() => setEditingName(true)}>
          {projectName}
          <span style={{ color: 'var(--text-3)', fontSize: 10, marginLeft: 4 }}>✏️</span>
        </button>
      )}

      {/* Status flash */}
      {status && (
        <span style={{
          fontSize: 11,
          color: status.type === 'ok' ? 'var(--node-db)' : 'var(--node-auth)',
          background: status.type === 'ok' ? '#34d39922' : '#f8717122',
          padding: '3px 10px',
          borderRadius: 6,
          marginLeft: 8,
        }}>
          {status.type === 'ok' ? '✓' : '✗'} {status.msg}
        </span>
      )}

      <div style={{ flex: 1 }} />

      {/* Stats */}
      <div style={styles.stats}>
        <span>{nodes.length} nós</span>
        <span>·</span>
        <span>{edges.length} conexões</span>
      </div>

      <div style={styles.divider} />

      {/* Ações */}
      <div style={styles.actions}>
        <TopBtn onClick={handleOpen} title="Abrir projeto">📂</TopBtn>
        <TopBtn onClick={handleSave} title="Salvar projeto">💾</TopBtn>
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          style={{
            ...styles.generateBtn,
            opacity: isGenerating ? .6 : 1,
            cursor: isGenerating ? 'wait' : 'pointer',
          }}
        >
          {isGenerating ? '⏳ Gerando...' : '🚀 Gerar Código'}
        </button>
      </div>

      {/* Controles da janela (Electron) */}
      {isElectron && (
        <div style={styles.winControls}>
          <WinBtn color="#f59e0b" onClick={() => window.electron.window.minimize()} />
          <WinBtn color="#34d399" onClick={() => window.electron.window.maximize()} />
          <WinBtn color="#f87171" onClick={() => window.electron.window.close()} />
        </div>
      )}
    </header>
  )
}

function TopBtn({ onClick, title, children }) {
  return (
    <button onClick={onClick} title={title} style={styles.topBtn}>
      {children}
    </button>
  )
}

function WinBtn({ color, onClick }) {
  return (
    <button onClick={onClick} style={{ ...styles.winBtn, background: color }} />
  )
}

const styles = {
  bar: {
    height: 44,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '0 16px',
    background: 'var(--bg-1)',
    borderBottom: '1px solid var(--border)',
    flexShrink: 0,
    zIndex: 10,
    WebkitAppRegion: 'drag',
    userSelect: 'none',
  },
  drag: {
    position: 'absolute',
    inset: 0,
    height: 44,
    WebkitAppRegion: 'drag',
    pointerEvents: 'none',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    WebkitAppRegion: 'no-drag',
  },
  logoText: {
    fontSize: 14,
    fontWeight: 700,
    color: 'var(--accent)',
    letterSpacing: '.5px',
  },
  divider: {
    width: 1,
    height: 20,
    background: 'var(--border)',
    flexShrink: 0,
  },
  nameBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-1)',
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
    padding: '2px 6px',
    borderRadius: 4,
    WebkitAppRegion: 'no-drag',
  },
  nameInput: {
    background: 'var(--bg-3)',
    border: '1px solid var(--accent)',
    borderRadius: 4,
    color: 'var(--text-1)',
    fontSize: 13,
    padding: '2px 8px',
    outline: 'none',
    WebkitAppRegion: 'no-drag',
  },
  stats: {
    display: 'flex',
    gap: 6,
    fontSize: 11,
    color: 'var(--text-3)',
    WebkitAppRegion: 'no-drag',
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    WebkitAppRegion: 'no-drag',
  },
  topBtn: {
    background: 'var(--bg-3)',
    border: '1px solid var(--border)',
    borderRadius: 6,
    padding: '4px 10px',
    cursor: 'pointer',
    fontSize: 13,
    color: 'var(--text-2)',
  },
  generateBtn: {
    background: 'var(--accent)',
    border: 'none',
    borderRadius: 6,
    padding: '6px 16px',
    color: '#fff',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
    letterSpacing: '.3px',
  },
  winControls: {
    display: 'flex',
    gap: 6,
    marginLeft: 8,
    WebkitAppRegion: 'no-drag',
  },
  winBtn: {
    width: 12,
    height: 12,
    borderRadius: '50%',
    border: 'none',
    cursor: 'pointer',
  },
}
