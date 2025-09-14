// ===== src/App.jsx =====
import React, { useEffect, useMemo, useState } from 'react'
import UpgradeDialog from './components/UpgradeDialog'
import {
  saveMessage,
  listMessages,
  deleteMessage,
  listFolders,
  addFolder,
  moveMessageToFolder,
  getSetting,
  setSetting,
} from './lib/db.js'

// Trial limits
const TRIAL_MESSAGE_LIMIT = 100
const TRIAL_TOTAL_MB = 200

function Header({ myCode, onSetCode, currentView, setView }) {
  return (
    <div className="flex items-center justify-between px-4 py-3 border-b bg-white">
      <div className="flex items-center gap-3">
        <div className="text-2xl font-bold">AIPostie</div>
        <nav className="hidden sm:flex items-center gap-2 text-sm">
          <button className={`px-3 py-1 rounded ${currentView==='inbox'?'bg-gray-900 text-white':'hover:bg-gray-100'}`} onClick={() => setView('inbox')}>Inbox</button>
          <button className={`px-3 py-1 rounded ${currentView==='sent'?'bg-gray-900 text-white':'hover:bg-gray-100'}`} onClick={() => setView('sent')}>Sent</button>
          <button className={`px-3 py-1 rounded ${currentView==='compose'?'bg-gray-900 text-white':'hover:bg-gray-100'}`} onClick={() => setView('compose')}>Compose</button>
        </nav>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-sm text-gray-600">My Code: <span className="font-semibold">{myCode || 'not set'}</span></div>
        <button className="px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700" onClick={onSetCode}>Set Code</button>
      </div>
    </div>
  )
}

function Sidebar({ folders, onAddFolder, onSelectFolder, selectedFolderId }) {
  const [newName, setNewName] = useState('')
  return (
    <aside className="w-64 shrink-0 border-r bg-white p-3 hidden lg:block">
      <div className="font-semibold mb-2">Folders</div>
      <div className="space-y-1">
        <button
          onClick={() => onSelectFolder(null)}
          className={`w-full text-left px-3 py-2 rounded ${selectedFolderId==null?'bg-gray-900 text-white':'hover:bg-gray-100'}`}
        >All</button>
        {folders.map(f => (
          <button
            key={f.id}
            onClick={() => onSelectFolder(f.id)}
            className={`w-full text-left px-3 py-2 rounded ${selectedFolderId===f.id?'bg-gray-900 text-white':'hover:bg-gray-100'}`}
          >{f.name}</button>
        ))}
      </div>
      <div className="mt-4 flex gap-2">
        <input className="border rounded px-2 py-1 w-full" placeholder="New folder" value={newName} onChange={e=>setNewName(e.target.value)} />
        <button className="px-2 py-1 rounded bg-gray-900 text-white" onClick={()=>{ if(!newName.trim()) return; onAddFolder(newName.trim()); setNewName('') }}>Add</button>
      </div>
    </aside>
  )
}

function MessageList({ items, onDelete, onMove, folders }) {
  if (!items.length) {
    return <div className="text-gray-500 p-8">No messages yet.</div>
  }
  return (
    <ul className="divide-y">
      {items.map(msg => (
        <li key={msg.id} className="p-4 hover:bg-gray-50">
          <div className="flex items-start justify-between">
            <div className="max-w-2xl">
              <div className="text-sm text-gray-500">
                {new Date(msg.createdAt).toLocaleString()}
              </div>
              <div className="font-semibold">{msg.subject || '(No subject)'}</div>
              <div className="text-sm text-gray-600">
                To: {msg.to.join(', ') || '—'}
                {msg.cc.length ? `  •  CC: ${msg.cc.join(', ')}` : ''}
              </div>
              <p className="mt-2 whitespace-pre-wrap">{msg.body}</p>

              {/* Attachments */}
              {msg.attachments && msg.attachments.length > 0 && (
                <div className="mt-3">
                  <div className="text-sm font-medium text-gray-700">Attachments:</div>
                  <ul className="list-disc pl-5 text-sm text-blue-700">
                    {msg.attachments.map((f, i) => (
                      <li
                        key={i}
                        className="cursor-pointer hover:underline"
                        onClick={() => {
                          if (window.electronAPI?.showItem) {
                            window.electronAPI.showItem(f.path || f.name)
                          } else {
                            alert(`Would open: ${f.name}`)
                          }
                        }}
                      >
                        {f.name} ({Math.round((f.size || 0) / 1024)} KB)
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <select
                className="border rounded px-2 py-1"
                defaultValue=""
                onChange={(e) => {
                  const v = e.target.value
                  if (v) onMove(msg.id, Number(v))
                }}
              >
                <option value="" disabled>Move…</option>
                {folders.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
              <button
                className="px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700"
                onClick={() => onDelete(msg.id)}
              >
                Delete
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}

// ===== Compose component =====
function Compose({ onSubmit, myCode, onOverLimit }) {
  const [to, setTo] = useState('')
  const [cc, setCc] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [attachments, setAttachments] = useState([])

  const totalBytes = useMemo(() => attachments.reduce((s, f) => s + (f.size || 0), 0), [attachments])
  const totalMB = Math.round(totalBytes / (1024 * 1024))
  const overLimit = totalMB > TRIAL_TOTAL_MB
  const canSend = useMemo(
    () => to.trim().length > 0 && body.trim().length > 0 && !overLimit,
    [to, body, overLimit]
  )

  async function handleAttach() {
    if (window.electronAPI?.pickAttachments) {
      const files = await window.electronAPI.pickAttachments()
      if (files && files.length) {
        setAttachments(prev => [...prev, ...files])
      }
    } else {
      alert("Attachment picking not available in this build.")
    }
  }

  // Trigger upgrade dialog if attachments exceed trial
  useEffect(() => {
    if (overLimit) {
      onOverLimit("You’ve exceeded the trial attachment size limit. Please upgrade to continue.")
    }
  }, [overLimit, onOverLimit])

  return (
    <div className="p-4 max-w-3xl">
      <div className="grid gap-3">
        <div className="grid grid-cols-12 items-center gap-2">
          <label className="col-span-2 text-right text-sm text-gray-600">From</label>
          <input className="col-span-10 border rounded px-3 py-2" value={myCode || ''} placeholder="Set your code (top-right)" readOnly />
        </div>
        <div className="grid grid-cols-12 items-center gap-2">
          <label className="col-span-2 text-right text-sm text-gray-600">To</label>
          <input className="col-span-10 border rounded px-3 py-2" value={to} onChange={e=>setTo(e.target.value)} placeholder="e.g. AIP-1234, BOX-4567" />
        </div>
        <div className="grid grid-cols-12 items-center gap-2">
          <label className="col-span-2 text-right text-sm text-gray-600">CC</label>
          <input className="col-span-10 border rounded px-3 py-2" value={cc} onChange={e=>setCc(e.target.value)} placeholder="optional codes, comma-separated" />
        </div>
        <div className="grid grid-cols-12 items-center gap-2">
          <label className="col-span-2 text-right text-sm text-gray-600">Subject</label>
          <input className="col-span-10 border rounded px-3 py-2" value={subject} onChange={e=>setSubject(e.target.value)} placeholder="Subject" />
        </div>
        <div className="grid grid-cols-12 items-start gap-2">
          <label className="col-span-2 text-right text-sm text-gray-600 pt-2">Message</label>
          <textarea className="col-span-10 border rounded px-3 py-2 min-h-[220px]" value={body} onChange={e=>setBody(e.target.value)} placeholder="Write your message…" />
        </div>

        {/* Attachments section */}
        <div className="flex items-center gap-2">
          <button className="px-3 py-1 rounded bg-gray-600 text-white hover:bg-gray-700" onClick={handleAttach}>
            Attach Files
          </button>
          <span className={`ml-3 text-sm ${overLimit ? 'text-red-600 font-semibold' : 'text-gray-700'}`}>
            Attachments total: {totalMB}MB / {TRIAL_TOTAL_MB}MB
          </span>
        </div>
        {attachments.length > 0 && (
          <ul className="ml-3 text-sm text-gray-700 list-disc">
            {attachments.map((f, i) => (
              <li key={i}>{f.name} ({Math.round((f.size || 0) / 1024)} KB)</li>
            ))}
          </ul>
        )}

        <div className="flex justify-end gap-2">
          <button
            disabled={!canSend}
            className={`px-4 py-2 rounded text-white ${canSend ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-300 cursor-not-allowed'}`}
            onClick={() => {
              const msg = {
                direction: 'sent',
                to: to.split(',').map(s=>s.trim()).filter(Boolean),
                cc: cc.split(',').map(s=>s.trim()).filter(Boolean),
                subject,
                body,
                attachments,
              }
              onSubmit(msg)
              setTo(''); setCc(''); setSubject(''); setBody(''); setAttachments([])
            }}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [view, setView] = useState('inbox')
  const [inbox, setInbox] = useState([])
  const [sent, setSent] = useState([])
  const [folders, setFolders] = useState([])
  const [selectedFolderId, setSelectedFolderId] = useState(null)
  const [myCode, setMyCode] = useState('')
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [upgradeMessage, setUpgradeMessage] = useState("")

  useEffect(() => {
    if (listMessages('inbox').length === 0 && listMessages('sent').length === 0) {
      saveMessage({ direction: 'inbox', to: ['YOU'], cc: [], subject: 'Welcome to AIPostie', body: 'This is a demo inbox message.', attachments: [] })
    }
    refresh()
  }, [])

  function refresh() {
    setInbox(listMessages('inbox'))
    setSent(listMessages('sent'))
    setFolders(listFolders())
    setMyCode(getSetting('myCode') || '')
  }

  function handleSend(msg) {
    saveMessage(msg)
    refresh()
    setView('sent')

    if (listMessages('sent').length > TRIAL_MESSAGE_LIMIT) {
      setUpgradeMessage("You’ve exceeded the trial message limit. Please upgrade to continue.")
      setShowUpgrade(true)
    }
  }

  async function handleAddFolder(name) {
    addFolder(name)
    refresh()
  }

  function filtered(items) {
    if (selectedFolderId == null) return items
    return items.filter(m => m.folderId === selectedFolderId)
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <Header
        myCode={myCode}
        currentView={view}
        setView={setView}
        onSetCode={() => {
          const val = prompt('Enter your AIPostie code (e.g., AIP-1234)')
          if (val && val.trim()) { setSetting('myCode', val.trim()); setMyCode(val.trim()) }
        }}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          folders={folders}
          onAddFolder={handleAddFolder}
          onSelectFolder={setSelectedFolderId}
          selectedFolderId={selectedFolderId}
        />

        <main className="flex-1 overflow-auto">
          {view === 'compose' && (
            <Compose onSubmit={handleSend} myCode={myCode} onOverLimit={(msg)=>{ setUpgradeMessage(msg); setShowUpgrade(true) }} />
          )}

          {view !== 'compose' && (
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xl font-semibold">{view === 'inbox' ? 'Inbox' : 'Sent'}</h2>
                <button className="px-3 py-1 rounded bg-gray-900 text-white hover:bg-gray-800" onClick={()=>setView('compose')}>New</button>
              </div>
              <MessageList
                items={filtered(view==='inbox'? inbox : sent)}
                onDelete={(id)=>{ deleteMessage(id); refresh() }}
                onMove={(messageId, folderId)=>{ moveMessageToFolder(messageId, folderId); refresh() }}
                folders={folders}
              />
            </div>
          )}
        </main>
      </div>

      {/* Upgrade dialog */}
      <UpgradeDialog open={showUpgrade} onClose={()=>setShowUpgrade(false)} message={upgradeMessage} />
    </div>
  )
}
