import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'
import {
  createDB,
  saveMessage,
  listMessages,
  getSetting,
  setSetting,
  deleteMessage,
  listFolders,
  addFolder,
  renameFolder,
  deleteFolder,
  moveMessageToFolder,
} from '../src/lib/db.js'
import fs from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

let mainWindow

async function createWindow() {
  await createDB(app.getPath('userData'))

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 1000,
    minHeight: 700,
    title: 'AIPostie',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  })

  const isDev = !app.isPackaged
  if (isDev) {
    await mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    await mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

app.whenReady().then(createWindow)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})

// IPC: Settings
ipcMain.handle('settings:get', async (_e, key) => getSetting(key))
ipcMain.handle('settings:set', async (_e, { key, value }) => setSetting(key, value))

// IPC: File picking for attachments
ipcMain.handle('attachments:pick', async () => {
  const res = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: 'All Files', extensions: ['*'] },
      {
        name: 'Common',
        extensions: [
          'png',
          'jpg',
          'jpeg',
          'gif',
          'webp',
          'pdf',
          'txt',
          'doc',
          'docx',
          'xls',
          'xlsx',
          'zip',
        ],
      },
    ],
  })

  if (res.canceled) return []

  // Map each file into { name, path, size }
  return res.filePaths.map((p) => {
    try {
      const stats = fs.statSync(p)
      return {
        name: path.basename(p),
        path: p,
        size: stats.size,
      }
    } catch {
      return {
        name: path.basename(p),
        path: p,
        size: 0,
      }
    }
  })
})

// IPC: Messaging
ipcMain.handle('messages:send', async (_e, draft) => {
  const saved = await saveMessage({ ...draft, direction: 'sent' })
  return saved
})

ipcMain.handle('messages:list', async (_e, { box }) => {
  return listMessages(box) // 'inbox' or 'sent'
})

ipcMain.handle('messages:delete', async (_e, id) => deleteMessage(id))

// IPC: Folders
ipcMain.handle('folders:list', async () => listFolders())
ipcMain.handle('folders:add', async (_e, name) => addFolder(name))
ipcMain.handle('folders:rename', async (_e, { id, name }) => renameFolder(id, name))
ipcMain.handle('folders:delete', async (_e, id) => deleteFolder(id))
ipcMain.handle('folders:moveMessage', async (_e, { messageId, folderId }) =>
  moveMessageToFolder(messageId, folderId)
)

// Utility
ipcMain.handle('shell:showItem', async (_e, filePath) => {
  shell.showItemInFolder(filePath)
})
