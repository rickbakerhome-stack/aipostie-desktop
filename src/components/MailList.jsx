import React from 'react'

export default function MailList({ items, title, onDelete, onMove }) {
  return (
    <div className="bg-white rounded-2xl shadow">
      <div className="px-4 py-3 border-b font-semibold">{title}</div>
      <ul className="divide-y">
        {items.map(m => (
          <li key={m.id} className="px-4 py-3 space-y-1">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">{m.subject || '(no subject)'}</div>
                <div className="text-sm text-gray-500">{m.to.join(', ')} {m.cc.length ? `(cc: ${m.cc.join(', ')})` : ''}</div>
              </div>
              <div className="text-xs text-gray-400">{new Date(m.createdAt).toLocaleString()}</div>
            </div>
            {m.body && <div className="text-sm text-gray-700">{m.body}</div>}
            <div className="text-xs text-gray-500">Attachments: {m.attachments.length}</div>
            <div className="flex gap-2 pt-1">
              <button className="text-red-600 text-sm" onClick={()=>onDelete?.(m.id)}>delete</button>
              <button className="text-blue-600 text-sm" onClick={()=>onMove?.(m.id)}>move to folder</button>
            </div>
          </li>
        ))}
        {!items.length && <li className="px-4 py-6 text-gray-500 text-sm text-center">No messages</li>}
      </ul>
    </div>
  )
}
