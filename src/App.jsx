import React, { useState, useEffect } from "react";

export default function App() {
  const [code, setCode] = useState("");
  const [inbox, setInbox] = useState([]);
  const [outbox, setOutbox] = useState([]);
  const [activeTab, setActiveTab] = useState("inbox");

  const fetchMessages = async () => {
    if (!code) return;

    try {
      const [inRes, outRes] = await Promise.all([
        fetch(`/mailbox/load.php?code=${code}&type=inbox`),
        fetch(`/mailbox/load.php?code=${code}&type=outbox`),
      ]);

      const inboxData = await inRes.json();
      const outboxData = await outRes.json();

      setInbox(inboxData.reverse());
      setOutbox(outboxData.reverse());
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  const renderMessages = (messages) => {
    if (!messages || messages.length === 0) {
      return <p className="text-gray-500 text-sm mt-2">No messages yet.</p>;
    }

    return messages.map((msg, idx) => (
      <div
        key={idx}
        className="border p-4 mb-2 rounded bg-white shadow-sm text-sm"
      >
        <p><strong>From:</strong> {msg.fromCode}</p>
        <p><strong>To:</strong> {msg.toCode}</p>
        <p><strong>Subject:</strong> {msg.subject}</p>
        <p><strong>Time:</strong> {msg.time}</p>
        <p className="mt-2 whitespace-pre-wrap">{msg.message}</p>
        {msg.file && (
          <p className="mt-2">
            <a
              href={`/mailbox_data/${code}/${msg.file}`}
              className="text-blue-500 underline"
              target="_blank"
              rel="noreferrer"
            >
              📎 {msg.file}
            </a>
          </p>
        )}
      </div>
    ));
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">AIPOSTIE Mailbox</h1>

      <input
        type="text"
        placeholder="Enter your AIPOSTIE Code (e.g. AIPOSTIE1)"
        className="border px-3 py-2 rounded w-full mb-4"
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        onKeyDown={(e) => e.key === "Enter" && fetchMessages()}
      />

      <div className="flex gap-4 mb-4">
        <button
          className={`px-4 py-2 rounded ${
            activeTab === "inbox" ? "bg-blue-600 text-white" : "bg-gray-100"
          }`}
          onClick={() => setActiveTab("inbox")}
        >
          Inbox
        </button>
        <button
          className={`px-4 py-2 rounded ${
            activeTab === "outbox" ? "bg-blue-600 text-white" : "bg-gray-100"
          }`}
          onClick={() => setActiveTab("outbox")}
        >
          Sent
        </button>
        <button
          className="ml-auto bg-green-500 text-white px-4 py-2 rounded"
          onClick={fetchMessages}
        >
          🔄 Refresh
        </button>
      </div>

      {activeTab === "inbox" ? renderMessages(inbox) : renderMessages(outbox)}
    </div>
  );
}
