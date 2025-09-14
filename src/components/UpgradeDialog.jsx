import React from "react";

export default function UpgradeDialog({ open, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl p-6 max-w-md w-full">
        <h2 className="text-xl font-bold mb-2">Upgrade to AIPostie Starter</h2>
        <p className="text-gray-600 mb-4">
          Your free trial has reached its limit. Unlock more messages, bigger
          file sizes, and premium support by upgrading now.
        </p>

        <div className="bg-gray-50 border rounded-lg p-4 mb-4">
          <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
            <li>250 message credits / month</li>
            <li>Multiple codes supported</li>
            <li>Larger file attachments</li>
            <li>Basic support included</li>
          </ul>
          <div className="text-center mt-3 font-semibold text-indigo-600">
            $5 / month
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button
            className="px-4 py-2 rounded-lg border text-gray-600 hover:bg-gray-100"
            onClick={onClose}
          >
            Maybe Later
          </button>
          <button
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
            onClick={() => {
              alert("Redirecting to payment…");
              onClose();
            }}
          >
            Upgrade Now
          </button>
        </div>
      </div>
    </div>
  );
}
