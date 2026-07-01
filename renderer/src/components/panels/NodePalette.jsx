import React, { useState } from 'react'
import { NODE_TYPES_META } from '../../store/useStore.js'

const CATEGORIES = ['UI', 'Ação', 'Banco', 'API', 'Auth', 'Lógica']

export default function NodePalette({ onDragStart }) {
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState(new Set(CATEGORIES))

  const toggle = (cat) => setExpanded((prev) => {
    const next = new Set(prev)
    next.has(cat) ? next.delete(cat) : next.add(cat)
    return next
  })

  const grouped = CATEGORIES.reduce((acc, cat) => {
    acc[cat] = Object.entries(NODE_TYPES_META).filter(
      ([, m]) => m.category === cat &&
        (!search || m.label.toLowerCase().includes(search.toLowerCase()))
    )
    return acc
  }, {})

  return (
    <aside style={styles.panel}>
      <div style={styles.header}>
        <span style={styles.title}>Nós</span>
      </div>

      <div style={styles.search}>
        <input
          placeholder="Buscar..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.input}
        />
      </div>

      <div style={styles.list}>
        {CATEGORIES.map((cat) => {
          const items = grouped[cat]
          if (!items.length) return null
          return (
            <div key={cat}>
              <button style={styles.catHeader} onClick={() => toggle(cat)}>
                <span style={{ color: getCatColor(cat), fontSize: 10, fontWeight: 700, letterSpacing: '.5px', textTransform: 'uppercase' }}>
                  {cat}
                </span>
                <span style={{ color: 'var(--text-3)', fontSize: 10 }}>
                  {expanded.has(cat) ? '▾' : '▸'}
                </span>
              </button>
              {expanded.has(cat) && items.map(([type, meta]) => (
                <div
                  key={type}
                  draggable
                  onDragStart={(e) => onDragStart(e, type)}
                  style={styles.nodeItem}
                  title={`Arraste para o canvas`}
                >
                  <span style={{ fontSize: 14 }}>{meta.icon}</span>
                  <span style={{ color: 'var(--text-2)', fontSize: 12, userSelect: 'none' }}>{meta.label}</span>
                  <span style={{
                    marginLeft: 'auto',
                    width: 6, height: 6,
                    borderRadius: '50%',
                    background: meta.color,
                    flexShrink: 0,
                  }} />
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </aside>
  )
}

function getCatColor(cat) {
  return {
    UI: 'var(--node-ui)',
    Ação: 'var(--node-action)',
    Banco: 'var(--node-db)',
    API: 'var(--node-api)',
    Auth: 'var(--node-auth)',
    Lógica: 'var(--node-logic)',
  }[cat] || 'var(--text-2)'
}

const styles = {
  panel: {
    width: 220,
    flexShrink: 0,
    background: 'var(--bg-1)',
    borderRight: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  header: {
    padding: '14px 16px 10px',
    borderBottom: '1px solid var(--border)',
  },
  title: {
    fontSize: 11,
    fontWeight: 700,
    color: 'var(--text-3)',
    textTransform: 'uppercase',
    letterSpacing: '.8px',
  },
  search: {
    padding: '10px 12px',
    borderBottom: '1px solid var(--border)',
  },
  input: {
    width: '100%',
    background: 'var(--bg-3)',
    border: '1px solid var(--border)',
    borderRadius: 6,
    padding: '6px 10px',
    color: 'var(--text-1)',
    fontSize: 12,
    outline: 'none',
  },
  list: {
    flex: 1,
    overflowY: 'auto',
    padding: '4px 0',
  },
  catHeader: {
    width: '100%',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 16px 4px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
  },
  nodeItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '7px 16px',
    cursor: 'grab',
    borderRadius: 0,
    transition: 'background .1s',
  },
}
