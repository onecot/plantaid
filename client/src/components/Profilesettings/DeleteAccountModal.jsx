import { useState } from "react";
import { AlertTriangle } from "lucide-react";




export function DeleteAccountModal({ show, onClose, onConfirm }) {
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  if (!show) return null;

  const handleConfirm = () => {
  const success = onConfirm(deleteConfirmText);

  if (success !== false) {
    setDeleteConfirmText("");
    onClose();

    // 👉 QUAY VỀ HOME
    window.location.href = "https://plant-aid.vercel.app/";
  }
};


  const handleClose = () => {
    setDeleteConfirmText("");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-red-100 rounded-full">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          <h3 className="text-xl text-gray-900">Delete Account?</h3>
        </div>
        <p className="text-gray-600 mb-4">
          Are you sure you want to delete your account? This will permanently remove
          all your data, including your profile, scan history, and settings. This
          action cannot be undone.
        </p>
        <div className="mb-6">
          <label className="block text-sm text-gray-700 mb-2">
            Type <span className="font-bold">DELETE</span> to confirm:
          </label>
          <input
            type="text"
            value={deleteConfirmText}
            onChange={(e) => setDeleteConfirmText(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
            placeholder="Type DELETE"
          />
        </div>
        <div className="flex gap-3 justify-end">
          <button
            onClick={handleClose}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={deleteConfirmText !== "DELETE"}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
}
