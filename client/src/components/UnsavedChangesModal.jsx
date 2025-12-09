import { useEffect } from 'react'
import { X } from 'lucide-react'

/**
 * UnsavedChangesModal - Warning modal when user tries to close with unsaved changes
 */
export default function UnsavedChangesModal({ isOpen, onDiscard, onCancel, onSave, isSaving }) {
    // Handle Escape key to cancel
    useEffect(() => {
        function handleKeyDown(e) {
            if (e.key === 'Escape') {
                onCancel()
            }
        }

        if (isOpen) {
            document.addEventListener('keydown', handleKeyDown)
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [isOpen, onCancel])

    if (!isOpen) return null

    return (
        <div
            className="fixed inset-0 bg-black/30 flex items-center justify-center z-[60] p-4"
            onClick={onCancel}
        >
            <div
                className="bg-white rounded-xl p-6 max-w-md w-full shadow-xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-gray-800">Unsaved Changes</h2>
                    <button
                        onClick={onCancel}
                        className="p-1 text-gray-400 hover:text-gray-600 transition cursor-pointer"
                    >
                        <X size={20} />
                    </button>
                </div>
                <p className="text-sm text-gray-600 mb-6">
                    You have unsaved changes. Do you want to save them before closing?
                </p>
                <div className="flex gap-3 justify-end">
                    <button
                        onClick={onDiscard}
                        className="px-4 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm font-medium rounded-lg transition cursor-pointer"
                    >
                        Discard
                    </button>
                    <button
                        onClick={onCancel}
                        className="px-4 py-2.5 border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-lg transition cursor-pointer"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onSave}
                        disabled={isSaving}
                        className="px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition cursor-pointer disabled:opacity-50"
                    >
                        {isSaving ? 'Saving...' : 'Save'}
                    </button>
                </div>
            </div>
        </div>
    )
}
