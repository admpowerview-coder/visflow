import React, { useState, useEffect } from 'react'
import { useStore } from '../../store/useStore.js'

export default function PropertiesPanel() {
  const selectedNode = useStore((s) => s.selectedNode)
  const updateNodeConfig = useStore((s) => s.updateNodeConfig)
  const updateNodeLabel = useStore((s) => s.updateNodeLabel)
  const deleteNode = useStore((s) => s.deleteNode)
  const nodes = useStore((s) => s.nodes)

  // Sincroniza com o nó atualizado no store
  const node = nodes.find((n) => n.id === selectedNode?.id) || null

  const [label, setLabel] = useState('')
  useEffect(() => { setLabel(node?.data?.label || '') }, [node?.id])

  if (!node) return (
    <aside style={styles.panel}>
      <div style={styles.empty}>
        <span style={{ fontSize: 28 }}>👈</span>
        <p style={{ color: 'var(--text-3)', fontSize: 12, textAlign: 'center', marginTop: 8 }}>
          Selecione um nó<br />para editar suas propriedades
        </p>
      </div>
    </aside>
  )

  const { data } = node
  const config = data.config || {}

  const setConfig = (key, value) => updateNodeConfig(node.id, { [key]: value })

  return (
    <aside style={styles.panel}>
      {/* Header */}
      <div style={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 18 }}>{data.icon}</span>
          <div>
            <div style={{ fontSize: 10, color: data.color, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.5px' }}>
              {data.category}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-1)', fontWeight: 600 }}>{data.type}</div>
          </div>
        </div>
        <button onClick={() => deleteNode(node.id)} style={styles.deleteBtn} title="Deletar nó">
          🗑️
        </button>
      </div>

      {/* Campos */}
      <div style={styles.body}>
        {/* Label */}
        <Field label="Nome do nó">
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onBlur={() => updateNodeLabel(node.id, label)}
            style={styles.input}
          />
        </Field>

        <Divider />

        {/* Configs específicas por tipo */}
        <ConfigFields type={data.type} config={config} setConfig={setConfig} />

        {/* ID do nó */}
        <Divider />
        <div style={{ padding: '0 0 8px' }}>
          <span style={{ fontSize: 9, color: 'var(--text-3)', fontFamily: 'var(--mono)' }}>
            ID: {node.id}
          </span>
        </div>
      </div>
    </aside>
  )
}

// ─── Configs por tipo ────────────────────────────────────────────────────────
function ConfigFields({ type, config, setConfig }) {
  if (type === 'ui_page') return (<>
    <Field label="Rota">
      <input value={config.route || ''} onChange={(e) => setConfig('route', e.target.value)} style={styles.input} />
    </Field>
    <Field label="Título">
      <input value={config.title || ''} onChange={(e) => setConfig('title', e.target.value)} style={styles.input} />
    </Field>
    <Field label="Protegida (auth)">
      <Toggle value={config.protected} onChange={(v) => setConfig('protected', v)} />
    </Field>
  </>)

  if (type === 'ui_form') return (<>
    <Field label="Campos (separados por vírgula)">
      <input
        value={(config.fields || []).join(', ')}
        onChange={(e) => setConfig('fields', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
        style={styles.input}
      />
    </Field>
    <Field label="Label do botão">
      <input value={config.submitLabel || ''} onChange={(e) => setConfig('submitLabel', e.target.value)} style={styles.input} />
    </Field>
  </>)

  if (type === 'db_table') return (<>
    <Field label="Nome da tabela">
      <input value={config.name || ''} onChange={(e) => setConfig('name', e.target.value)} style={styles.input} />
    </Field>
    <Field label="Campos">
      <FieldsEditor fields={config.fields || []} onChange={(f) => setConfig('fields', f)} />
    </Field>
  </>)

  if (type === 'api_endpoint') return (<>
    <Field label="Método">
      <select value={config.method || 'GET'} onChange={(e) => setConfig('method', e.target.value)} style={styles.select}>
        {['GET','POST','PUT','PATCH','DELETE'].map((m) => <option key={m}>{m}</option>)}
      </select>
    </Field>
    <Field label="Path">
      <input value={config.path || ''} onChange={(e) => setConfig('path', e.target.value)} style={styles.input} placeholder="/api/..." />
    </Field>
    <Field label="Autenticação">
      <Toggle value={config.auth} onChange={(v) => setConfig('auth', v)} />
    </Field>
    <Field label="Descrição">
      <textarea value={config.description || ''} onChange={(e) => setConfig('description', e.target.value)} style={styles.textarea} rows={2} />
    </Field>
  </>)

  if (type === 'auth_login') return (<>
    <Field label="Provider">
      <select value={config.provider || 'local'} onChange={(e) => setConfig('provider', e.target.value)} style={styles.select}>
        <option value="local">Local (email/senha)</option>
        <option value="google">Google OAuth</option>
        <option value="github">GitHub OAuth</option>
      </select>
    </Field>
    <Field label="Usar JWT">
      <Toggle value={config.jwt} onChange={(v) => setConfig('jwt', v)} />
    </Field>
  </>)

  if (type === 'action_fetch' || type === 'action_create' || type === 'action_update') return (<>
    <Field label="Endpoint">
      <input value={config.endpoint || ''} onChange={(e) => setConfig('endpoint', e.target.value)} style={styles.input} placeholder="/api/..." />
    </Field>
    <Field label="Método">
      <select value={config.method || 'GET'} onChange={(e) => setConfig('method', e.target.value)} style={styles.select}>
        {['GET','POST','PUT','PATCH','DELETE'].map((m) => <option key={m}>{m}</option>)}
      </select>
    </Field>
  </>)

  if (type === 'logic_if') return (<>
    <Field label="Condição">
      <input value={config.condition || ''} onChange={(e) => setConfig('condition', e.target.value)} style={styles.input} placeholder="ex: user.role === 'admin'" />
    </Field>
  </>)

  if (type === 'api_external') return (<>
    <Field label="Base URL">
      <input value={config.baseUrl || ''} onChange={(e) => setConfig('baseUrl', e.target.value)} style={styles.input} placeholder="https://api.exemplo.com" />
    </Field>
    <Field label="Descrição">
      <textarea value={config.description || ''} onChange={(e) => setConfig('description', e.target.value)} style={styles.textarea} rows={2} />
    </Field>
  </>)

  if (type === 'auth_guard') return (<>
    <Field label="Roles permitidos">
      <input
        value={(config.roles || []).join(', ')}
        onChange={(e) => setConfig('roles', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
        style={styles.input} placeholder="user, admin"
      />
    </Field>
    <Field label="Redirecionar para">
      <input value={config.redirect || '/login'} onChange={(e) => setConfig('redirect', e.target.value)} style={styles.input} />
    </Field>
  </>)

  return <p style={{ color: 'var(--text-3)', fontSize: 11, padding: '8px 0' }}>Configure este nó aqui.</p>
}

// ─── Helpers de UI ────────────────────────────────────────────────────────────
function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={{ display: 'block', fontSize: 10, color: 'var(--text-3)', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.4px' }}>
        {label}
      </label>
      {children}
    </div>
  )
}

function Divider() {
  return <div style={{ borderTop: '1px solid var(--border)', margin: '12px 0' }} />
}

function Toggle({ value, onChange }) {
  return (
    <button
      onClick={() => onChange(!value)}
      style={{
        background: value ? 'var(--accent)' : 'var(--bg-3)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        width: 36, height: 20,
        cursor: 'pointer',
        position: 'relative',
        transition: 'background .2s',
      }}
    >
      <span style={{
        position: 'absolute',
        top: 2, left: value ? 18 : 2,
        width: 14, height: 14,
        background: '#fff',
        borderRadius: '50%',
        transition: 'left .2s',
      }} />
    </button>
  )
}

function FieldsEditor({ fields, onChange }) {
  return (
    <div>
      {fields.map((f, i) => (
        <div key={i} style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
          <input
            value={f.name}
            onChange={(e) => { const next = [...fields]; next[i] = { ...f, name: e.target.value }; onChange(next) }}
            style={{ ...styles.input, flex: 1 }}
            placeholder="nome"
          />
          <select
            value={f.type}
            onChange={(e) => { const next = [...fields]; next[i] = { ...f, type: e.target.value }; onChange(next) }}
            style={{ ...styles.select, flex: 1 }}
          >
            {['uuid','text','varchar','int','float','boolean','timestamp','json'].map((t) => <option key={t}>{t}</option>)}
          </select>
          <button onClick={() => onChange(fields.filter((_, j) => j !== i))} style={{ background: 'none', border: 'none', color: 'var(--node-auth)', cursor: 'pointer', fontSize: 12 }}>✕</button>
        </div>
      ))}
      <button
        onClick={() => onChange([...fields, { name: 'campo', type: 'text' }])}
        style={{ fontSize: 11, color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', padding: '4px 0' }}
      >
        + Adicionar campo
      </button>
    </div>
  )
}

const styles = {
  panel: {
    width: 260,
    flexShrink: 0,
    background: 'var(--bg-1)',
    borderLeft: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  empty: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 16px',
    borderBottom: '1px solid var(--border)',
  },
  body: {
    flex: 1,
    overflowY: 'auto',
    padding: '14px 16px',
  },
  deleteBtn: {
    background: 'var(--bg-3)',
    border: '1px solid var(--border)',
    borderRadius: 6,
    padding: '4px 8px',
    cursor: 'pointer',
    fontSize: 13,
  },
  input: {
    width: '100%',
    background: 'var(--bg-3)',
    border: '1px solid var(--border)',
    borderRadius: 6,
    padding: '6px 8px',
    color: 'var(--text-1)',
    fontSize: 12,
    outline: 'none',
    fontFamily: 'var(--mono)',
  },
  select: {
    width: '100%',
    background: 'var(--bg-3)',
    border: '1px solid var(--border)',
    borderRadius: 6,
    padding: '6px 8px',
    color: 'var(--text-1)',
    fontSize: 12,
    outline: 'none',
  },
  textarea: {
    width: '100%',
    background: 'var(--bg-3)',
    border: '1px solid var(--border)',
    borderRadius: 6,
    padding: '6px 8px',
    color: 'var(--text-1)',
    fontSize: 12,
    outline: 'none',
    resize: 'vertical',
    fontFamily: 'var(--mono)',
  },
}
