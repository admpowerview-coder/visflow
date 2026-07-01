const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electron', {
  // Controle da janela
  window: {
    minimize: () => ipcRenderer.send('window:minimize'),
    maximize: () => ipcRenderer.send('window:maximize'),
    close:    () => ipcRenderer.send('window:close'),
  },
  // Projeto
  project: {
    save: (args) => ipcRenderer.invoke('project:save', args),
    open: ()     => ipcRenderer.invoke('project:open'),
  },
  // Geração de código / export
  code: {
    export: (args) => ipcRenderer.invoke('code:export', args),
  },
  // Auto-updater
  updater: {
    check:   ()  => ipcRenderer.invoke('updater:check'),
    install: ()  => ipcRenderer.send('updater:install'),
    onStatus: (cb) => ipcRenderer.on('updater:status', (_, data) => cb(data)),
  },
  // App info
  app: {
    version: () => ipcRenderer.invoke('app:version'),
  },
})
