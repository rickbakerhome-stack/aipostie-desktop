import React, { useEffect, useState } from 'react'
import { saveMyCode, loadMyCode } from '../lib/store.js'

export default function SettingsModal({ open, onClose }) {
  const [code, setCode] = useState('')

  useEffect(() => { if (open) loadMyCode().then(v => setCode(v || '')) }, [open])

  const onSave = async () => {
    await saveMyCode(code.trim())
    onClose()
  }

  if (!open) return null
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-xl font-semibold mb-4">Your AIPostie Code</h2>
        <input
          className="w-full border rounded-lg px-3 py-2"
          placeholder="e.g. AIP-1234"
          value={code}
          onChange={e => setCode(e.target.value)}
        />
        <div className="flex gap-2 justify-end mt-6">
          <button className="px-4 py-2 rounded-lg border" onClick={onClose}>Cancel</button>
          <button className="px-4 py-2 rounded-lg bg-blue-600 text-white" onClick={onSave}>Save</button>
        </div>
      </div>
    </div>
  )
}
