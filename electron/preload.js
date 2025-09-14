// ===== electron/preload.js =====
import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  // Pick attachments (returns array of { name, path, size })
  pickAttachments: () => ipcRenderer.invoke('attachments:pick'),

  // Show file/folder in OS file explorer
  showItem: (filePath) => ipcRenderer.invoke('shell:showItem', filePath)
})
