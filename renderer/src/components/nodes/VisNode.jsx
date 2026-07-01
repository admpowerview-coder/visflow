import React, { memo } from 'react'
import { Handle, Position } from 'reactflow'
import { useStore } from '../../store/useStore.js'

const VisNode = memo(({ id, data, selected }) => {
  const selectNode = useStore((s) => s.selectNode)

  return (
    <div
      className="vis-node"
      onClick={() => selectNode(id)}
      style={{
        '--node-color': data.color,
        outline: selected ? `2px solid ${data.color}` : '2px solid transparent',
      }}
    >
      {/* Handle entrada */}
      <Handle type="target" position={Position.Left} />

      {/* Cabeçalho do nó */}
      <div className="vis-node__header">
        <span className="vis-node__icon">{data.icon}</span>
        <div className="vis-node__meta">
          <span className="vis-node__label">{data.label}</span>
          <span className="vis-node__category">{data.category}</span>
        </div>
      </div>

      {/* Preview de config */}
      <div className="vis-node__body">
        <NodePreview type={data.type} config={data.config} />
      </div>

      {/* Handle saída */}
      <Handle type="source" position={Position.Right} />

      <style>{`
        .vis-node {
          background: var(--bg-2);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          min-width: 200px;
          max-width: 260px;
          cursor: pointer;
          transition: border-color .15s, box-shadow .15s;
          border-top: 3px solid var(--node-color);
        }
        .vis-node:hover {
          border-color: var(--node-color);
          box-shadow: 0 0 0 1px var(--node-color)22, 0 8px 24px #00000044;
        }
        .vis-node__header {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 12px 8px;
          border-bottom: 1px solid var(--border);
        }
        .vis-node__icon { font-size: 16px; flex-shrink: 0; }
        .vis-node__meta { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
        .vis-node__label {
          font-size: 12px;
          font-weight: 600;
          color: var(--text-1);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .vis-node__category {
          font-size: 10px;
          color: var(--node-color);
          text-transform: uppercase;
          letter-spacing: .5px;
          font-weight: 500;
        }
        .vis-node__body {
          padding: 8px 12px 10px;
        }
        .vis-node__prop {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 2px 0;
        }
        .vis-node__prop-key {
          font-size: 10px;
          color: var(--text-3);
          font-family: var(--mono);
        }
        .vis-node__prop-val {
          font-size: 10px;
          color: var(--text-2);
          font-family: var(--mono);
          max-width: 120px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .vis-node__tag {
          display: inline-block;
          background: var(--node-color)22;
          color: var(--node-color);
          border-radius: 4px;
          padding: 1px 5px;
          font-size: 9px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: .3px;
        }
      `}</style>
    </div>
  )
})

// ─── Previews por tipo de nó ─────────────────────────────────────────────────
function NodePreview({ type, config }) {
  if (!config) return null

  if (type === 'ui_page') return (
    <>
      <Prop k="rota" v={config.route} />
      <Prop k="título" v={config.title} />
      {config.protected && <span className="vis-node__tag">🔐 protegida</span>}
    </>
  )

  if (type === 'ui_form') return (
    <>
      <Prop k="campos" v={config.fields?.join(', ')} />
      <Prop k="botão" v={config.submitLabel} />
    </>
  )

  if (type === 'db_table') return (
    <>
      <Prop k="tabela" v={config.name} />
      <Prop k="campos" v={`${config.fields?.length || 0} colunas`} />
    </>
  )

  if (type === 'api_endpoint') return (
    <>
      <span className="vis-node__tag">{config.method}</span>
      {' '}
      <span style={{ fontSize: 10, color: 'var(--text-2)', fontFamily: 'var(--mono)' }}>
        {config.path}
      </span>
    </>
  )

  if (type === 'auth_login') return (
    <>
      <Prop k="provider" v={config.provider} />
      <Prop k="jwt" v={config.jwt ? 'sim' : 'não'} />
    </>
  )

  if (type === 'action_fetch' || type === 'action_create') return (
    <>
      <span className="vis-node__tag">{config.method || 'GET'}</span>
      {config.endpoint && <Prop k="endpoint" v={config.endpoint} />}
    </>
  )

  if (type === 'logic_if') return (
    <Prop k="if" v={config.condition || '...'} />
  )

  if (type === 'db_query') return (
    <>
      <Prop k="tabela" v={config.table || '...'} />
      <span className="vis-node__tag">{config.operation}</span>
    </>
  )

  return null
}

function Prop({ k, v }) {
  if (!v) return null
  return (
    <div className="vis-node__prop">
      <span className="vis-node__prop-key">{k}</span>
      <span className="vis-node__prop-val">{String(v)}</span>
    </div>
  )
}

export default VisNode
