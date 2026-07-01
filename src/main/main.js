const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const { autoUpdater } = require('electron-updater')
const path = require('path')
const fs = require('fs')

const isDev = process.env.NODE_ENV === 'development'

// ── Auto-updater ─────────────────────────────────────────────────────────────
function setupUpdater(win) {
  if (isDev) return // não verifica updates em dev

  autoUpdater.checkForUpdatesAndNotify()

  autoUpdater.on('update-available', (info) => {
    win.webContents.send('updater:status', {
      type: 'available',
      msg: `Nova versão ${info.version} disponível. Baixando...`,
    })
  })

  autoUpdater.on('update-not-available', () => {
    win.webContents.send('updater:status', {
      type: 'latest',
      msg: 'Você está na versão mais recente.',
    })
  })

  autoUpdater.on('download-progress', (progress) => {
    win.webContents.send('updater:status', {
      type: 'progress',
      msg: `Baixando: ${Math.round(progress.percent)}%`,
      percent: progress.percent,
    })
  })

  autoUpdater.on('update-downloaded', () => {
    win.webContents.send('updater:status', {
      type: 'ready',
      msg: 'Atualização pronta! Reinicie para aplicar.',
    })
  })

  autoUpdater.on('error', (err) => {
    win.webContents.send('updater:status', {
      type: 'error',
      msg: `Erro no update: ${err.message}`,
    })
  })
}

// ── Janela principal ─────────────────────────────────────────────────────────
function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 600,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#0f1117',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (isDev) {
    win.loadURL('http://localhost:3000')
    win.webContents.openDevTools()
  } else {
    win.loadFile(path.join(__dirname, '../../renderer/dist/index.html'))
  }

  setupUpdater(win)
  return win
}

// ── IPC: janela ──────────────────────────────────────────────────────────────
ipcMain.on('window:minimize', (e) => BrowserWindow.fromWebContents(e.sender).minimize())
ipcMain.on('window:maximize', (e) => {
  const win = BrowserWindow.fromWebContents(e.sender)
  win.isMaximized() ? win.unmaximize() : win.maximize()
})
ipcMain.on('window:close', (e) => BrowserWindow.fromWebContents(e.sender).close())

// ── IPC: updater ─────────────────────────────────────────────────────────────
ipcMain.on('updater:install', () => {
  autoUpdater.quitAndInstall()
})
ipcMain.handle('updater:check', () => {
  if (!isDev) autoUpdater.checkForUpdates()
})
ipcMain.handle('app:version', () => app.getVersion())

// ── IPC: projeto ──────────────────────────────────────────────────────────────
ipcMain.handle('project:save', async (e, { filePath, data }) => {
  try {
    const target = filePath || (await dialog.showSaveDialog({
      title: 'Salvar projeto',
      filters: [{ name: 'VisFlow Project', extensions: ['vfp'] }],
    })).filePath
    if (!target) return { ok: false }
    fs.writeFileSync(target, JSON.stringify(data, null, 2), 'utf-8')
    return { ok: true, filePath: target }
  } catch (err) {
    return { ok: false, error: err.message }
  }
})

ipcMain.handle('project:open', async () => {
  try {
    const { filePaths } = await dialog.showOpenDialog({
      title: 'Abrir projeto',
      filters: [{ name: 'VisFlow Project', extensions: ['vfp'] }],
      properties: ['openFile'],
    })
    if (!filePaths[0]) return { ok: false }
    const raw = fs.readFileSync(filePaths[0], 'utf-8')
    return { ok: true, filePath: filePaths[0], data: JSON.parse(raw) }
  } catch (err) {
    return { ok: false, error: err.message }
  }
})

// ── IPC: export de código ─────────────────────────────────────────────────────
ipcMain.handle('code:export', async (e, { outputPath, files }) => {
  try {
    const target = outputPath || (await dialog.showOpenDialog({
      title: 'Escolha a pasta de destino',
      properties: ['openDirectory'],
    })).filePaths[0]
    if (!target) return { ok: false }
    for (const [relativePath, content] of Object.entries(files)) {
      const abs = path.join(target, relativePath)
      fs.mkdirSync(path.dirname(abs), { recursive: true })
      fs.writeFileSync(abs, content, 'utf-8')
    }
    return { ok: true, outputPath: target }
  } catch (err) {
    return { ok: false, error: err.message }
  }
})

app.whenReady().then(createWindow)
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow() })
