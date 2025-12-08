import { X, Leaf, AlertTriangle, CheckCircle, Trash2 } from 'lucide-react'

export default function ViewDiagnosisModal({ isOpen, onClose, diagnosis, onRemove }) {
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
    const recommendations = diagnosis.recommendations || []

    return (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-100 rounded-lg">
                            <Leaf size={20} className="text-green-600" />
                        </div>
                        <h2 className="text-lg font-semibold text-gray-800">Diagnosis Details</h2>
                    </div>
                    <button
                        onClick={onClose}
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
                    {recommendations.length > 0 && (
                        <div className="mt-6 pt-6 border-t border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Treatment Recommendations</h3>
                            <ul className="space-y-3">
                                {recommendations.map((rec, index) => (
                                    <li
                                        key={index}
                                        className="flex items-start gap-3 p-3 bg-green-50 rounded-lg"
                                    >
                                        <span className="flex-shrink-0 w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                                            {index + 1}
                                        </span>
                                        <p className="text-gray-700">{rec}</p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex justify-between p-6 border-t border-gray-200">
                    {onRemove && (
                        <button
                            onClick={() => { onRemove(diagnosis); onClose(); }}
                            className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition cursor-pointer flex items-center gap-2"
                        >
                            <Trash2 size={16} />
                            Remove
                        </button>
                    )}
                    <button
                        onClick={onClose}
                        className={`px-6 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-medium rounded-lg transition cursor-pointer ${!onRemove ? 'ml-auto' : ''}`}
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    )
}
