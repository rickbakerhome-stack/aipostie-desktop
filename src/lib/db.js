// src/lib/db.js
// Simple in-memory fallback DB (no better-sqlite3 needed)

export function createDB() {
  console.log("⚠️ Using in-memory DB (no SQLite).");
  return true;
}

let settings = {};
let messages = [];
let folders = [];
let messageId = 1;
let folderId = 1;

// Settings
export function getSetting(key) {
  return settings[key] || null;
}

export function setSetting(key, value) {
  settings[key] = value;
  return true;
}

// Messages
export function saveMessage(msg) {
  const newMsg = {
    id: messageId++,
    direction: msg.direction || "sent",
    to: (msg.to || []),
    cc: (msg.cc || []),
    subject: msg.subject || "",
    body: msg.body || "",
    attachments: msg.attachments || [],
    folderId: msg.folderId || null,
    createdAt: new Date().toISOString()
  };
  messages.push(newMsg);
  return { id: newMsg.id };
}

export function listMessages(box) {
  const dir = box === "inbox" ? "inbox" : "sent";
  return messages
    .filter(m => m.direction === dir)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function deleteMessage(id) {
  messages = messages.filter(m => m.id !== id);
  return true;
}

// Folders
export function listFolders() {
  return folders;
}

export function addFolder(name) {
  const f = { id: folderId++, name };
  folders.push(f);
  return f;
}

export function renameFolder(id, name) {
  const f = folders.find(f => f.id === id);
  if (f) f.name = name;
  return true;
}

export function deleteFolder(id) {
  folders = folders.filter(f => f.id !== id);
  messages = messages.map(m =>
    m.folderId === id ? { ...m, folderId: null } : m
  );
  return true;
}

export function moveMessageToFolder(messageId, folderId) {
  const m = messages.find(m => m.id === messageId);
  if (m) m.folderId = folderId;
  return true;
}
