import { useState, useEffect, useCallback } from 'react'
import { X, Leaf, AlertTriangle, CheckCircle, Trash2, Save } from 'lucide-react'
import EditableRecommendation from './common/EditableRecommendation'
import UnsavedChangesModal from './UnsavedChangesModal'
import { API_BASE } from '../utils/api'

export default function ViewDiagnosisModal({ isOpen, onClose, diagnosis, onRemove, onUpdate, showToast }) {
    const [editedRecommendations, setEditedRecommendations] = useState([])
    const [note, setNote] = useState('')
    const [hasChanges, setHasChanges] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [showUnsavedModal, setShowUnsavedModal] = useState(false)

    // Initialize state when diagnosis changes
    useEffect(() => {
        if (diagnosis) {
            setEditedRecommendations(diagnosis.recommendations || [])
            setNote(diagnosis.note || '')
            setHasChanges(false)
        }
    }, [diagnosis])

    // Track changes
    useEffect(() => {
        if (!diagnosis) return

        const originalRecs = JSON.stringify(diagnosis.recommendations || [])
        const currentRecs = JSON.stringify(editedRecommendations)
        const originalNote = diagnosis.note || ''

        const recsChanged = originalRecs !== currentRecs
        const noteChanged = note !== originalNote

        setHasChanges(recsChanged || noteChanged)
    }, [diagnosis, editedRecommendations, note])

    // Handle browser tab close warning
    useEffect(() => {
        function handleBeforeUnload(e) {
            if (hasChanges) {
                e.preventDefault()
                e.returnValue = ''
            }
        }

        if (isOpen && hasChanges) {
            window.addEventListener('beforeunload', handleBeforeUnload)
        }

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload)
        }
    }, [isOpen, hasChanges])

    // Handle Escape key to close modal
    useEffect(() => {
        function handleKeyDown(e) {
            if (e.key === 'Escape') {
                handleClose()
            }
        }

        if (isOpen) {
            document.addEventListener('keydown', handleKeyDown)
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [isOpen, hasChanges])

    const handleRecommendationChange = useCallback((index, newValue) => {
        setEditedRecommendations(prev => {
            const updated = [...prev]
            updated[index] = newValue
            return updated
        })
    }, [])

    async function handleSave() {
        if (!diagnosis || !hasChanges) return

        setIsSaving(true)
        try {
            const user = JSON.parse(localStorage.getItem('user'))
            if (!user?.id) {
                showToast?.('Please log in to save changes', 'warning')
                return
            }

            const response = await fetch(`${API_BASE}/api/diagnoses/${diagnosis.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user.id,
                    recommendations: editedRecommendations,
                    note: note,
                }),
            })

            const data = await response.json()

            if (data.success) {
                showToast?.('Changes saved successfully!', 'success')
                setHasChanges(false)
                // Update parent state
                onUpdate?.(data.data)
            } else {
                showToast?.(data.error?.message || 'Failed to save changes', 'error')
            }
        } catch (error) {
            console.error('Save error:', error)
            showToast?.('Failed to save changes. Please try again.', 'error')
        } finally {
            setIsSaving(false)
        }
    }

    function handleClose() {
        if (hasChanges) {
            setShowUnsavedModal(true)
        } else {
            onClose()
        }
    }

    function handleDiscardChanges() {
        setShowUnsavedModal(false)
        setEditedRecommendations(diagnosis?.recommendations || [])
        setNote(diagnosis?.note || '')
        setHasChanges(false)
        showToast?.('Changes discarded', 'info')
        onClose()
    }

    async function handleSaveAndClose() {
        await handleSave()
        setShowUnsavedModal(false)
        onClose()
    }

    if (!isOpen || !diagnosis) return null

    // Determine severity badge color
    const getSeverityColor = () => {
        if (diagnosis.severity === 'No severity') return 'bg-gray-100 text-gray-600'
        if (diagnosis.severity === 'Low') return 'bg-green-100 text-green-700'
        if (diagnosis.severity === 'Medium') return 'bg-yellow-100 text-yellow-700'
        if (diagnosis.severity === 'High') return 'bg-red-100 text-red-700'
        return 'bg-gray-100 text-gray-600'
    }

    // Determine status icon and color
    const getStatusInfo = () => {
        const disease = diagnosis.disease
        if (!diagnosis.has_leaf || disease === 'None' || disease === 'Healthy') {
            return {
                icon: <CheckCircle size={20} />,
                label: 'Healthy',
                color: 'text-green-600 bg-green-50'
            }
        }
        return {
            icon: <AlertTriangle size={20} />,
            label: 'Disease Detected',
            color: 'text-red-600 bg-red-50'
        }
    }

    const statusInfo = getStatusInfo()

    return (
        <>
            <div
                className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4"
                onClick={handleClose}
            >
                <div
                    className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-6 border-b border-gray-200">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <Leaf size={20} className="text-green-600" />
                            </div>
                            <h2 className="text-lg font-semibold text-gray-800">Diagnosis Details</h2>
                            {hasChanges && (
                                <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs font-medium rounded-full">
                                    Unsaved
                                </span>
                            )}
                        </div>
                        <button
                            onClick={handleClose}
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition cursor-pointer"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-6 overflow-y-auto flex-1">
                        <div className="grid md:grid-cols-2 gap-6">
                            {/* Image Section */}
                            <div className="space-y-4">
                                <img
                                    src={diagnosis.image_url}
                                    alt="Plant scan"
                                    className="w-full h-64 object-cover rounded-xl border border-gray-200"
                                />
                                <div className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg ${statusInfo.color}`}>
                                    {statusInfo.icon}
                                    <span className="font-medium">{statusInfo.label}</span>
                                </div>
                            </div>

                            {/* Details Section */}
                            <div className="space-y-4">
                                {/* Disease Name */}
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Detected Condition</p>
                                    <div className="flex items-center gap-3">
                                        <p className="text-2xl font-semibold text-gray-800">
                                            {diagnosis.disease || 'No Disease'}
                                        </p>
                                        <span className={`px-2 py-1 rounded-md text-xs font-medium ${getSeverityColor()}`}>
                                            {diagnosis.severity || 'N/A'}
                                        </span>
                                    </div>
                                </div>

                                {/* Confidence */}
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Confidence Level</p>
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-gradient-to-r from-green-400 to-green-600 rounded-full transition-all"
                                                style={{ width: diagnosis.confidence || '0%' }}
                                            />
                                        </div>
                                        <span className="text-lg font-semibold text-gray-700 min-w-[60px] text-right">
                                            {diagnosis.confidence || 'N/A'}
                                        </span>
                                    </div>
                                </div>

                                {/* Scan Date */}
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Scanned On</p>
                                    <p className="text-gray-700 font-medium">
                                        {new Date(diagnosis.created_at).toLocaleString('en-US', {
                                            weekday: 'long',
                                            month: 'long',
                                            day: 'numeric',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            hour12: true
                                        })}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Recommendations Section */}
                        {editedRecommendations.length > 0 && (
                            <div className="mt-6 pt-6 border-t border-gray-200">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4">Treatment Recommendations</h3>
                                <p className="text-sm text-gray-500 mb-3">Hover over a recommendation to edit it</p>
                                <ul className="space-y-3">
                                    {editedRecommendations.map((rec, index) => (
                                        <EditableRecommendation
                                            key={index}
                                            value={rec}
                                            onChange={handleRecommendationChange}
                                            index={index}
                                        />
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Notes Section */}
                        <div className="mt-6 pt-6 border-t border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-800 mb-3">Personal Notes</h3>
                            <textarea
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                placeholder="Add your own notes about this diagnosis..."
                                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                                rows={4}
                            />
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex justify-between p-6 border-t border-gray-200">
                        <div className="flex gap-2">
                            {onRemove && (
                                <button
                                    onClick={() => { onRemove(diagnosis); onClose(); }}
                                    className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition cursor-pointer flex items-center gap-2"
                                >
                                    <Trash2 size={16} />
                                    Remove
                                </button>
                            )}
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={handleSave}
                                disabled={!hasChanges || isSaving}
                                className={`px-4 py-2.5 text-sm font-medium rounded-lg transition flex items-center gap-2 ${hasChanges && !isSaving
                                    ? 'bg-green-600 hover:bg-green-700 text-white cursor-pointer'
                                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                    }`}
                            >
                                <Save size={16} />
                                {isSaving ? 'Saving...' : 'Save'}
                            </button>
                            <button
                                onClick={handleClose}
                                className="px-6 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-medium rounded-lg transition cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <UnsavedChangesModal
                isOpen={showUnsavedModal}
                onDiscard={handleDiscardChanges}
                onCancel={() => setShowUnsavedModal(false)}
                onSave={handleSaveAndClose}
                isSaving={isSaving}
            />
        </>
    )
}
