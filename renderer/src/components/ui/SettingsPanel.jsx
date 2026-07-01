import React, { useState } from 'react'
import { useStore } from '../../store/useStore.js'

const MODELS = [
  { value: 'anthropic/claude-sonnet-4-6',   label: 'Claude Sonnet 4.6' },
  { value: 'anthropic/claude-opus-4-6',    label: 'Claude Opus 4.6' },
  { value: 'openai/gpt-4o',               label: 'GPT-4o' },
  { value: 'openai/gpt-4o-mini',          label: 'GPT-4o mini' },
  { value: 'google/gemini-2.0-flash',     label: 'Gemini 2.0 Flash' },
  { value: 'meta-llama/llama-3.3-70b-instruct', label: 'Llama 3.3 70B' },
  { value: 'deepseek/deepseek-chat',      label: 'DeepSeek Chat' },
  { value: 'mistralai/mistral-large',     label: 'Mistral Large' },
]

export default function SettingsPanel({ onClose }) {
  const openRouterKey  = useStore((s) => s.openRouterKey)
  const selectedModel  = useStore((s) => s.selectedModel)
  const setOpenRouterKey = useStore((s) => s.setOpenRouterKey)
  const setSelectedModel = useStore((s) => s.setSelectedModel)
  const [showKey, setShowKey] = useState(false)
  const [tmpKey, setTmpKey] = useState(openRouterKey)

  const handleSave = () => {
    setOpenRouterKey(tmpKey)
    onClose()
  }

  return (
    <div style={overlay}>
      <div style={modal}>
        <div style={header}>
          <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-1)' }}>⚙️ Configurações</span>
          <button onClick={onClose} style={closeBtn}>✕</button>
        </div>

        <div style={body}>
          <Section title="OpenRouter">
            <p style={desc}>Conecte sua chave do OpenRouter para usar qualquer LLM na geração de código assistida por IA.</p>
            <Label>API Key</Label>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                type={showKey ? 'text' : 'password'}
                value={tmpKey}
                onChange={(e) => setTmpKey(e.target.value)}
                placeholder="sk-or-..."
                style={input}
              />
              <button onClick={() => setShowKey((v) => !v)} style={iconBtn}>
                {showKey ? '🙈' : '👁️'}
              </button>
            </div>
            <a
              href="https://openrouter.ai/keys"
              target="_blank"
              rel="noreferrer"
              style={{ fontSize: 11, color: 'var(--accent)', marginTop: 4, display: 'block' }}
            >
              Obter chave gratuita →
            </a>
          </Section>

          <Section title="Modelo de IA">
            <Label>Modelo para geração assistida</Label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              style={select}
            >
              {MODELS.map((m) => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
            <p style={{ ...desc, marginTop: 6 }}>
              Este modelo será usado quando você pedir sugestões de nós ou ajustes assistidos por IA.
            </p>
          </Section>
        </div>

        <div style={footer}>
          <button onClick={onClose} style={cancelBtn}>Cancelar</button>
          <button onClick={handleSave} style={saveBtn}>Salvar</button>
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '.6px', marginBottom: 12 }}>
        {title}
      </div>
      {children}
    </div>
  )
}

function Label({ children }) {
  return <label style={{ display: 'block', fontSize: 11, color: 'var(--text-2)', fontWeight: 600, marginBottom: 4 }}>{children}</label>
}

const overlay = {
  position: 'fixed', inset: 0, background: '#00000088',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  zIndex: 1000,
}
const modal = {
  background: 'var(--bg-2)', border: '1px solid var(--border)',
  borderRadius: 'var(--radius-lg)', width: 460, maxHeight: '80vh',
  display: 'flex', flexDirection: 'column', overflow: 'hidden',
}
const header = {
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  padding: '16px 20px', borderBottom: '1px solid var(--border)',
}
const body   = { flex: 1, overflowY: 'auto', padding: '20px' }
const footer = {
  display: 'flex', justifyContent: 'flex-end', gap: 8,
  padding: '12px 20px', borderTop: '1px solid var(--border)',
}
const closeBtn  = { background: 'none', border: 'none', color: 'var(--text-2)', cursor: 'pointer', fontSize: 16 }
const cancelBtn = { background: 'var(--bg-3)', border: '1px solid var(--border)', color: 'var(--text-2)', borderRadius: 6, padding: '6px 16px', cursor: 'pointer', fontSize: 12 }
const saveBtn   = { background: 'var(--accent)', border: 'none', color: '#fff', borderRadius: 6, padding: '6px 16px', cursor: 'pointer', fontSize: 12, fontWeight: 600 }
const input     = { width: '100%', background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: 6, padding: '7px 10px', color: 'var(--text-1)', fontSize: 12, outline: 'none', fontFamily: 'var(--mono)' }
const select    = { width: '100%', background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: 6, padding: '7px 10px', color: 'var(--text-1)', fontSize: 12, outline: 'none' }
const iconBtn   = { background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 10px', cursor: 'pointer', flexShrink: 0 }
const desc      = { fontSize: 11, color: 'var(--text-3)', lineHeight: 1.5 }
