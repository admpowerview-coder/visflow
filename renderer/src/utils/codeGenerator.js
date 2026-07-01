/**
 * VisFlow Code Generator
 * Traduz o grafo de nós em código puro React + Node.js
 */

export function generateCode(nodes, edges, projectName = 'meu-app') {
  const files = {}
  const name = slugify(projectName)

  // Classifica os nós por categoria
  const pages    = nodes.filter((n) => n.data.type === 'ui_page')
  const forms    = nodes.filter((n) => n.data.type === 'ui_form')
  const tables   = nodes.filter((n) => n.data.type === 'db_table')
  const endpoints= nodes.filter((n) => n.data.type === 'api_endpoint')
  const authNode = nodes.find((n)  => n.data.type === 'auth_login')
  const extApis  = nodes.filter((n) => n.data.type === 'api_external')

  // ── package.json (frontend) ─────────────────────────────────────────────
  files['frontend/package.json'] = JSON.stringify({
    name: `${name}-frontend`,
    version: '0.1.0',
    scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
    dependencies: {
      react: '^18.2.0',
      'react-dom': '^18.2.0',
      'react-router-dom': '^6.22.0',
      axios: '^1.6.7',
    },
    devDependencies: {
      '@vitejs/plugin-react': '^4.2.1',
      vite: '^5.1.0',
    },
  }, null, 2)

  // ── package.json (backend) ──────────────────────────────────────────────
  files['backend/package.json'] = JSON.stringify({
    name: `${name}-backend`,
    version: '0.1.0',
    type: 'module',
    scripts: { dev: 'node --watch src/index.js', start: 'node src/index.js' },
    dependencies: {
      express: '^4.18.3',
      cors: '^2.8.5',
      pg: '^8.11.3',
      'pg-hstore': '^2.3.4',
      bcryptjs: '^2.4.3',
      jsonwebtoken: '^9.0.2',
      dotenv: '^16.4.5',
    },
  }, null, 2)

  // ── .env.example (backend) ──────────────────────────────────────────────
  files['backend/.env.example'] = [
    'PORT=3001',
    'DATABASE_URL=postgresql://user:password@localhost:5432/mydb',
    'JWT_SECRET=troque-por-um-segredo-forte',
    ...extApis.map((n) => `# ${n.data.label.toUpperCase().replace(/\s/g, '_')}_API_KEY=`),
  ].join('\n')

  // ── Backend: servidor principal ──────────────────────────────────────────
  files['backend/src/index.js'] = `import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
${endpoints.length ? `import routes from './routes/index.js'` : ''}
${authNode ? `import authRoutes from './routes/auth.js'` : ''}

dotenv.config()
const app = express()
app.use(cors())
app.use(express.json())

${authNode ? `app.use('/auth', authRoutes)` : ''}
${endpoints.length ? `app.use('/api', routes)` : ''}

app.get('/health', (_, res) => res.json({ ok: true }))

const PORT = process.env.PORT || 3001
app.listen(PORT, () => console.log(\`🚀 Servidor rodando na porta \${PORT}\`))
`

  // ── Backend: rotas da API ─────────────────────────────────────────────────
  if (endpoints.length) {
    const routeImports = endpoints.map((ep, i) =>
      `import route${i} from './${slugify(ep.data.config?.path || `route${i}`)}.js'`
    ).join('\n')

    const routeUses = endpoints.map((ep, i) => {
      const p = ep.data.config?.path || `/route${i}`
      return `router.use('${p}', route${i})`
    }).join('\n')

    files['backend/src/routes/index.js'] = `import { Router } from 'express'
${routeImports}
const router = Router()
${routeUses}
export default router
`

    endpoints.forEach((ep) => {
      const slug = slugify(ep.data.config?.path || ep.id)
      const method = (ep.data.config?.method || 'GET').toLowerCase()
      const auth = ep.data.config?.auth
      files[`backend/src/routes/${slug}.js`] = `import { Router } from 'express'
${auth ? `import { authMiddleware } from '../middleware/auth.js'` : ''}

const router = Router()

router.${method}('/', ${auth ? 'authMiddleware, ' : ''}async (req, res) => {
  try {
    // TODO: implementar lógica de ${ep.data.label}
    res.json({ data: [], message: '${ep.data.label}' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
`
    })
  }

  // ── Backend: auth ─────────────────────────────────────────────────────────
  if (authNode) {
    const cfg = authNode.data.config || {}
    files['backend/src/routes/auth.js'] = `import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { query } from '../db/client.js'

const router = Router()

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const result = await query('SELECT * FROM users WHERE email = $1', [email])
    const user = result.rows[0]
    if (!user) return res.status(401).json({ error: 'Usuário não encontrado' })
    const valid = await bcrypt.compare(password, user.password_hash)
    if (!valid) return res.status(401).json({ error: 'Senha incorreta' })
    const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' })
    res.json({ token, user: { id: user.id, email: user.email } })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body
    const hash = await bcrypt.hash(password, 10)
    const result = await query(
      'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
      [email, hash]
    )
    res.status(201).json({ user: result.rows[0] })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
`

    files['backend/src/middleware/auth.js'] = `import jwt from 'jsonwebtoken'

export function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ error: 'Token não fornecido' })
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ error: 'Token inválido' })
  }
}
`
  }

  // ── Backend: cliente de banco de dados ────────────────────────────────────
  files['backend/src/db/client.js'] = `import pg from 'pg'
import dotenv from 'dotenv'
dotenv.config()

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
export const query = (text, params) => pool.query(text, params)
export default pool
`

  // ── Backend: migrations SQL ───────────────────────────────────────────────
  if (tables.length || authNode) {
    const authTable = authNode ? `
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(50) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT NOW()
);` : ''

    const tableSql = tables.map((t) => {
      const cfg = t.data.config || {}
      const tName = cfg.name || 'tabela'
      const fields = (cfg.fields || []).map((f) => {
        if (f.pk) return `  ${f.name} UUID PRIMARY KEY DEFAULT gen_random_uuid()`
        const typeMap = { uuid: 'UUID', text: 'TEXT', varchar: 'VARCHAR(255)', int: 'INTEGER', float: 'DECIMAL', boolean: 'BOOLEAN', timestamp: 'TIMESTAMP DEFAULT NOW()', json: 'JSONB' }
        return `  ${f.name} ${typeMap[f.type] || 'TEXT'}`
      }).join(',\n')
      return `
CREATE TABLE IF NOT EXISTS ${tName} (
${fields}
);`
    }).join('\n')

    files['backend/src/db/migrations.sql'] = `-- Migrations geradas pelo VisFlow
-- Execute: psql $DATABASE_URL < src/db/migrations.sql
${authTable}
${tableSql}
`
  }

  // ── Frontend: estrutura base ──────────────────────────────────────────────
  files['frontend/index.html'] = `<!DOCTYPE html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${projectName}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`

  files['frontend/src/main.jsx'] = `import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)
`

  // ── Frontend: App com rotas ───────────────────────────────────────────────
  const pageImports = pages.map((p, i) =>
    `import Page${i} from './pages/Page${i}.jsx'`
  ).join('\n')

  const pageRoutes = pages.map((p, i) => {
    const cfg = p.data.config || {}
    const route = cfg.route || `/${i}`
    const guard = cfg.protected ? `<PrivateRoute>` : ''
    const guardClose = cfg.protected ? `</PrivateRoute>` : ''
    return `        <Route path="${route}" element={${guard}<Page${i} />${guardClose}} />`
  }).join('\n')

  files['frontend/src/App.jsx'] = `import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
${pageImports}
${authNode ? `import { PrivateRoute } from './components/PrivateRoute.jsx'` : ''}

export default function App() {
  return (
    <Routes>
${pageRoutes}
      <Route path="*" element={<Navigate to="${pages[0]?.data?.config?.route || '/'}" />} />
    </Routes>
  )
}
`

  // ── Frontend: páginas ─────────────────────────────────────────────────────
  pages.forEach((p, i) => {
    const cfg = p.data.config || {}
    // Acha nós conectados a esta página (formulários, listas)
    const connectedIds = edges
      .filter((e) => e.source === p.id || e.target === p.id)
      .map((e) => e.source === p.id ? e.target : e.source)
    const connectedNodes = nodes.filter((n) => connectedIds.includes(n.id))
    const connectedForms = connectedNodes.filter((n) => n.data.type === 'ui_form')
    const connectedLists = connectedNodes.filter((n) => n.data.type === 'ui_list')

    files[`frontend/src/pages/Page${i}.jsx`] = `import React from 'react'
${connectedForms.length ? `import { useForm } from '../hooks/useForm.js'` : ''}

export default function Page${i}() {
  return (
    <div className="page">
      <h1>${cfg.title || p.data.label}</h1>
${connectedForms.map((f, fi) => {
  const fCfg = f.data.config || {}
  return `
      {/* Formulário: ${f.data.label} */}
      <form onSubmit={(e) => { e.preventDefault(); /* TODO: chamar API */ }}>
${(fCfg.fields || []).map((field) => `        <div>
          <label>${field}</label>
          <input name="${field}" type="text" placeholder="${field}" />
        </div>`).join('\n')}
        <button type="submit">${fCfg.submitLabel || 'Enviar'}</button>
      </form>`
}).join('\n')}
    </div>
  )
}
`
  })

  // ── Frontend: contexto de auth ────────────────────────────────────────────
  if (authNode) {
    files['frontend/src/context/AuthContext.jsx'] = `import React, { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })

  const login = (token, userData) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
`

    files['frontend/src/components/PrivateRoute.jsx'] = `import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export function PrivateRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" />
}
`
  }

  // ── Frontend: cliente HTTP ────────────────────────────────────────────────
  files['frontend/src/api/client.js'] = `import axios from 'axios'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = \`Bearer \${token}\`
  return config
})

export default client
`

  // ── Frontend: CSS básico ──────────────────────────────────────────────────
  files['frontend/src/index.css'] = `*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: system-ui, sans-serif; background: #f9fafb; color: #111827; }
.page { max-width: 960px; margin: 0 auto; padding: 32px 24px; }
h1 { font-size: 24px; font-weight: 700; margin-bottom: 24px; }
input, select, textarea { width: 100%; padding: 8px 12px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px; }
button { background: #4f46e5; color: #fff; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-size: 14px; font-weight: 600; }
button:hover { background: #4338ca; }
form { display: flex; flex-direction: column; gap: 16px; max-width: 480px; }
label { display: block; font-size: 13px; font-weight: 500; margin-bottom: 4px; color: #374151; }
`

  // ── README ────────────────────────────────────────────────────────────────
  files['README.md'] = `# ${projectName}

Gerado pelo **VisFlow** 🚀

## Estrutura

\`\`\`
frontend/   → React + Vite
backend/    → Node.js + Express + PostgreSQL
\`\`\`

## Como rodar

### Backend
\`\`\`bash
cd backend
cp .env.example .env
# edite o .env com suas credenciais
npm install
npm run dev
\`\`\`

### Banco de dados
\`\`\`bash
psql $DATABASE_URL < src/db/migrations.sql
\`\`\`

### Frontend
\`\`\`bash
cd frontend
npm install
npm run dev
\`\`\`
`

  return files
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function slugify(str = '') {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'route'
}
