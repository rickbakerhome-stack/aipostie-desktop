import React, { useState } from 'react'

export default function MailComposer({ onSend }) {
  const [to, setTo] = useState('')
  const [cc, setCc] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [attachments, setAttachments] = useState([])

  const pickFiles = async () => {
    const files = await window.api.pickAttachments()
    if (files?.length) setAttachments(prev => [...prev, ...files])
  }

  const removeAttachment = (i) => setAttachments(prev => prev.filter((_, idx) => idx !== i))

  const submit = async () => {
    const draft = {
      to: to.split(',').map(s => s.trim()).filter(Boolean),
      cc: cc.split(',').map(s => s.trim()).filter(Boolean),
      subject, body, attachments
    }
    await onSend(draft)
    setSubject(''); setBody(''); setAttachments([])
  }

  return (
    <div className="bg-white rounded-2xl shadow p-4 space-y-3">
      <div className="grid gap-2">
        <input className="border rounded-lg px-3 py-2" placeholder="TO (codes, comma separated)" value={to} onChange={e=>setTo(e.target.value)} />
        <input className="border rounded-lg px-3 py-2" placeholder="CC (codes, comma separated)" value={cc} onChange={e=>setCc(e.target.value)} />
        <input className="border rounded-lg px-3 py-2" placeholder="Subject" value={subject} onChange={e=>setSubject(e.target.value)} />
      </div>
      <textarea className="w-full h-40 border rounded-lg px-3 py-2" placeholder="MESSAGE" value={body} onChange={e=>setBody(e.target.value)} />
      <div>
        <div className="flex items-center gap-2 mb-2">
          <button className="px-3 py-2 rounded-lg border" onClick={pickFiles}>Add attachments</button>
          <span className="text-sm text-gray-500">{attachments.length} file(s) attached</span>
        </div>
        {!!attachments.length && (
          <ul className="text-sm list-disc pl-5">
            {attachments.map((p, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="truncate max-w-[26rem]">{p}</span>
                <button className="text-red-600" onClick={()=>removeAttachment(i)}>remove</button>
                <button className="text-blue-600" onClick={()=>window.api.showInFolder(p)}>show</button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex justify-end">
        <button className="px-4 py-2 rounded-lg bg-green-600 text-white" onClick={submit}>Submit</button>
      </div>
    </div>
  )
}
