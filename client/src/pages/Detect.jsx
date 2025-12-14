import { useState, useEffect, useRef, useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import Toast, { useToast } from '../components/common/Toast'
import EditableRecommendation from '../components/common/EditableRecommendation'
import { Upload, Loader2, ArrowLeft, Save, Trash2, X, AlertTriangle } from 'lucide-react'
import { API_BASE } from '../utils/api'

export default function Detect() {
    const location = useLocation()
    const navigate = useNavigate()
    const [uploadedImage, setUploadedImage] = useState(null)
    const [imagePreview, setImagePreview] = useState(null)
    const [isProcessing, setIsProcessing] = useState(false)
    const [result, setResult] = useState(null)
    const [dragActive, setDragActive] = useState(false)
    const [isSaved, setIsSaved] = useState(false)
    const [showDiscardModal, setShowDiscardModal] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [uploadError, setUploadError] = useState(null)
    const [editedRecommendations, setEditedRecommendations] = useState([])
    const [note, setNote] = useState('')
    const { toast, showToast, hideToast } = useToast()
    const fileInputRef = useRef(null)
    const hasProcessedRef = useRef(false) // Track if image has been processed
    const base64ImageRef = useRef(null) // Store base64 image for saving

    // Initialize edited recommendations when result changes
    useEffect(() => {
        if (result?.recommendations) {
            setEditedRecommendations([...result.recommendations])
        }
    }, [result])

    const handleRecommendationChange = useCallback((index, newValue) => {
        setEditedRecommendations(prev => {
            const updated = [...prev]
            updated[index] = newValue
            return updated
        })
    }, [])

    // Restore state from sessionStorage on mount
    useEffect(() => {
        const savedState = sessionStorage.getItem('detectState')
        if (savedState) {
            try {
                const { imagePreview, result } = JSON.parse(savedState)
                setImagePreview(imagePreview)
                setResult(result)
                setUploadedImage({ name: 'Restored Image' }) // Dummy file object
                setIsProcessing(false) // Ensure not processing when restoring
                hasProcessedRef.current = true // Mark as already processed
            } catch (error) {
                console.error('Failed to restore state:', error)
            }
        }
    }, [])

    // Save state to sessionStorage when result changes
    useEffect(() => {
        if (result && imagePreview) {
            sessionStorage.setItem('detectState', JSON.stringify({
                imagePreview,
                result
            }))
        }
    }, [result, imagePreview])

    useEffect(() => {
        // Check if image was passed from Dashboard
        if (location.state?.imageFile && !hasProcessedRef.current) {
            // Clear any existing state
            sessionStorage.removeItem('detectState')
            hasProcessedRef.current = false // Reset processing flag
            handleImageUpload(location.state.imageFile)
        }
    }, [location.state])

    // Clear state when navigating away from Detect page
    useEffect(() => {
        return () => {
            // Cleanup function runs when component unmounts
            sessionStorage.removeItem('detectState')
        }
    }, [])

    function handleDrag(e) {
        e.preventDefault()
        e.stopPropagation()
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true)
        } else if (e.type === "dragleave") {
            setDragActive(false)
        }
    }

    function handleDrop(e) {
        e.preventDefault()
        e.stopPropagation()
        setDragActive(false)

        const files = e.dataTransfer.files
        if (files && files[0]) {
            handleFile(files[0])
        }
    }

    function handleFileInput(e) {
        const files = e.target.files
        if (files && files[0]) {
            handleFile(files[0])
        }
    }

    function handleFile(file) {
        // Clear any previous error
        setUploadError(null)

        // Validate that it's an image
        if (!file.type.startsWith('image/')) {
            setUploadError('Please upload an image file (PNG, JPG, JPEG, or GIF)')
            return
        }
        // Reset processing flag for new upload
        hasProcessedRef.current = false
        handleImageUpload(file)
    }

    function openFileDialog() {
        fileInputRef.current?.click()
    }

    async function handleImageUpload(imageFile) {
        // Prevent duplicate processing
        if (hasProcessedRef.current) {
            return
        }

        setUploadedImage(imageFile)

        // Create preview
        const reader = new FileReader()
        reader.onloadend = () => {
            setImagePreview(reader.result)
        }
        reader.readAsDataURL(imageFile)

        // Start processing
        setIsProcessing(true)
        hasProcessedRef.current = true // Mark as processing

        try {
            // Upload image to get URL (using base64 for now)
            const base64Image = await new Promise((resolve) => {
                const reader = new FileReader()
                reader.onloadend = () => resolve(reader.result)
                reader.readAsDataURL(imageFile)
            })

            // Call API
            const response = await fetch(`${API_BASE}/api/diagnose`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ imageUrl: base64Image })
            })

            const data = await response.json()

            if (data.success) {
                setResult(data.data)
                base64ImageRef.current = base64Image // Store for later saving
            } else {
                showToast('Error: ' + (data.error?.message || 'Failed to analyze image'), 'error')
                setResult(null)
            }
        } catch (error) {
            console.error('Error analyzing image:', error)
            showToast('Failed to analyze image. Please try again.', 'error')
            setResult(null)
        } finally {
            setIsProcessing(false)
        }
    }

    function handleNewDetection() {
        setUploadedImage(null)
        setImagePreview(null)
        setIsProcessing(false)
        setResult(null)
        setIsSaved(false)
        setEditedRecommendations([])
        setNote('')
        base64ImageRef.current = null
        // Clear saved state and reset processing flag
        sessionStorage.removeItem('detectState')
        hasProcessedRef.current = false
    }

    async function handleSave() {
        if (!result || !base64ImageRef.current) {
            showToast('No diagnosis to save', 'warning')
            return
        }

        setIsSaving(true)
        try {
            const user = JSON.parse(localStorage.getItem('user'))
            if (!user?.id) {
                showToast('Please log in to save diagnosis', 'warning')
                return
            }

            const saveResponse = await fetch(`${API_BASE}/api/diagnose/save`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user.id,
                    imageUrl: base64ImageRef.current,
                    diagnosis: result.diagnosis,
                    recommendations: editedRecommendations,
                    hasLeaf: result.hasLeaf,
                    message: result.message,
                    metadata: result.metadata,
                    note: note,
                })
            })

            const saveData = await saveResponse.json()
            if (saveData.success) {
                setIsSaved(true)
                showToast('Diagnosis saved successfully!', 'success')
            } else {
                showToast('Failed to save diagnosis', 'error')
            }
        } catch (error) {
            console.error('Failed to save diagnosis:', error)
            showToast('Failed to save diagnosis. Please try again.', 'error')
        } finally {
            setIsSaving(false)
        }
    }

    function handleDiscard() {
        setShowDiscardModal(true)
    }

    function confirmDiscard() {
        handleNewDetection()
        setShowDiscardModal(false)
        navigate('/')
    }

    function cancelDiscard() {
        setShowDiscardModal(false)
    }

    // Handle Escape key for discard modal
    useEffect(() => {
        function handleKeyDown(e) {
            if (e.key === 'Escape' && showDiscardModal) {
                cancelDiscard()
            }
        }

        if (showDiscardModal) {
            document.addEventListener('keydown', handleKeyDown)
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [showDiscardModal])

    function handleBackToDashboard() {
        // If there's a result that hasn't been saved, show confirmation
        if (result && !isSaved) {
            setShowDiscardModal(true)
        } else {
            navigate('/')
        }
    }

    return (
        <>
            <Header />
            <main className="bg-gray-50 pt-24 pb-16 min-h-screen">
                <section className="xl:w-6xl lg:w-4xl lg:px-0 md:w-full md:px-16 px-4 mx-auto">
                    {/* Back button */}
                    <button
                        onClick={handleBackToDashboard}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition cursor-pointer"
                    >
                        <ArrowLeft size={20} />
                        <span>Back to Dashboard</span>
                    </button>

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-2">
                        <h1 className="text-2xl sm:text-4xl font-medium">Plant Disease Detection</h1>

                        {/* Save and Discard buttons - show only when there's a result */}
                        {result && !isProcessing && (
                            <div className="flex gap-2">
                                <button
                                    onClick={handleSave}
                                    disabled={isSaved || isSaving}
                                    className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-sm sm:text-base font-medium transition ${isSaved
                                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                        : 'bg-green-600 hover:bg-green-700 text-white cursor-pointer'
                                        }`}
                                >
                                    <Save size={16} />
                                    <span className="hidden sm:inline">{isSaving ? 'Saving...' : isSaved ? 'Saved' : 'Save'}</span>
                                    <span className="sm:hidden">{isSaving ? '...' : isSaved ? '✓' : 'Save'}</span>
                                </button>
                                <button
                                    onClick={handleDiscard}
                                    className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm sm:text-base font-medium transition cursor-pointer"
                                >
                                    <Trash2 size={16} />
                                    <span className="hidden sm:inline">Discard</span>
                                </button>
                            </div>
                        )}
                    </div>
                    <p className="mt-2 text-sm sm:text-base text-gray-600">Upload an image to detect plant diseases</p>

                    {/* No image uploaded yet */}
                    {!uploadedImage && !isProcessing && (
                        <div className="mt-8">
                            <div
                                onDragEnter={handleDrag}
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                                onDrop={handleDrop}
                                onClick={openFileDialog}
                                className={`bg-white rounded-xl p-8 sm:p-16 text-center cursor-pointer transition-colors ${dragActive
                                    ? 'border-2 border-green-500 bg-green-50'
                                    : 'border-2 border-dashed border-gray-300 hover:border-green-400 hover:bg-gray-50'
                                    }`}
                            >
                                <Upload size={48} className="mx-auto text-gray-400 mb-4 sm:w-16 sm:h-16" />
                                <h2 className="text-lg sm:text-xl font-medium text-gray-800 mb-2">
                                    {dragActive ? 'Drop image here' : 'No Image Selected'}
                                </h2>
                                <p className="text-gray-600 mb-6">
                                    {dragActive ? 'Release to upload' : 'Click to browse or drag and drop an image'}
                                </p>
                                <div className="text-sm text-gray-500">
                                    PNG, JPG, JPEG, GIF up to 10MB
                                </div>
                                {uploadError && (
                                    <div className="mt-4 text-red-600 text-sm font-medium">
                                        {uploadError}
                                    </div>
                                )}
                            </div>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileInput}
                                className="hidden"
                            />
                        </div>
                    )}

                    {/* Processing state */}
                    {uploadedImage && isProcessing && (
                        <div className="mt-6 sm:mt-8 grid md:grid-cols-2 gap-4 sm:gap-8">
                            {/* Image preview */}
                            <div className="bg-white rounded-xl p-6 border border-gray-200">
                                <h2 className="text-lg font-medium mb-4">Uploaded Image</h2>
                                <img
                                    src={imagePreview}
                                    alt="Uploaded plant"
                                    className="w-full rounded-lg object-contain max-h-96"
                                />
                                <p className="mt-4 text-sm text-gray-600 truncate" title={uploadedImage.name}>{uploadedImage.name}</p>
                            </div>

                            {/* Processing indicator */}
                            <div className="bg-white rounded-xl p-6 border border-gray-200 flex flex-col items-center justify-center">
                                <Loader2 size={64} className="text-green-600 animate-spin mb-4" />
                                <h2 className="text-xl font-medium mb-2">Analyzing Image...</h2>
                                <p className="text-gray-600 text-center">
                                    Our AI is detecting diseases in your plant image. This may take a few moments.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Results */}
                    {uploadedImage && !isProcessing && result && (
                        <div className="mt-6 sm:mt-8 grid md:grid-cols-2 gap-4 sm:gap-8">
                            {/* Image preview */}
                            <div className="bg-white rounded-xl p-6 border border-gray-200">
                                <h2 className="text-lg font-medium mb-4">Uploaded Image</h2>
                                <img
                                    src={imagePreview}
                                    alt="Uploaded plant"
                                    className="w-full rounded-lg object-contain max-h-96"
                                />
                                <p className="mt-4 text-sm text-gray-600 truncate" title={uploadedImage.name}>{uploadedImage.name}</p>
                                <button
                                    onClick={handleNewDetection}
                                    className="mt-4 w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition cursor-pointer"
                                >
                                    New Detection
                                </button>
                            </div>

                            {/* Results */}
                            <div className="space-y-6">
                                {/* No leaf detected message */}
                                {!result.hasLeaf && result.message && (
                                    <div className="bg-yellow-50 rounded-xl p-6 border border-yellow-200">
                                        <p className="text-yellow-800 font-medium">{result.message}</p>
                                    </div>
                                )}

                                {/* Detection result */}
                                {result.hasLeaf && result.diagnosis && (
                                    <div className="bg-white rounded-xl p-6 border border-gray-200">
                                        <h2 className="text-lg font-medium mb-4">Detection Result</h2>
                                        <div className="space-y-4">
                                            <div>
                                                <p className="text-sm text-gray-600">Disease Detected</p>
                                                <p className={`text-2xl font-semibold ${result.diagnosis.disease === 'Healthy' ? 'text-green-600' :
                                                    result.diagnosis.disease === 'Undefined' ? 'text-gray-600' :
                                                        'text-red-600'
                                                    }`}>{result.diagnosis.disease}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-600">Confidence</p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                                                        <div
                                                            className="bg-green-600 h-2 rounded-full transition-all"
                                                            style={{ width: result.diagnosis.confidence }}
                                                        />
                                                    </div>
                                                    <span className="text-lg font-semibold">{result.diagnosis.confidence}</span>
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-600">Severity</p>
                                                <span className={`inline-block mt-1 px-3 py-1 rounded-full text-sm font-medium ${result.diagnosis.disease === 'Healthy' || result.diagnosis.severity === 'No severity' ? 'bg-gray-100 text-gray-600' :
                                                    result.diagnosis.severity === 'High' ? 'bg-red-100 text-red-800' :
                                                        result.diagnosis.severity === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                                                            'bg-green-100 text-green-800'
                                                    }`}>
                                                    {result.diagnosis.disease === 'Healthy' ? 'No severity' : result.diagnosis.severity}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Recommendations */}
                                {result.hasLeaf && editedRecommendations.length > 0 && (
                                    <div className="bg-white rounded-xl p-6 border border-gray-200">
                                        <h2 className="text-lg font-medium mb-4">Treatment Recommendations</h2>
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

                                {/* Notes */}
                                {result.hasLeaf && (
                                    <div className="bg-white rounded-xl p-6 border border-gray-200">
                                        <h2 className="text-lg font-medium mb-3">Personal Notes</h2>
                                        <textarea
                                            value={note}
                                            onChange={(e) => setNote(e.target.value)}
                                            placeholder="Add your own notes about this diagnosis..."
                                            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                                            rows={4}
                                        />
                                    </div>
                                )}

                                {/* Metadata */}
                                {result.metadata && (
                                    <div className="bg-white rounded-xl p-4 border border-gray-200">
                                        <div className="text-xs text-gray-500">
                                            <p>Model: {result.metadata.model}</p>
                                            <p>Tokens Used: {result.metadata.tokensUsed}</p>
                                            <p>Analyzed: {new Date(result.metadata.timestamp).toLocaleString()}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </section>
            </main>
            <Footer />

            {/* Discard Confirmation Modal */}
            {showDiscardModal && (
                <div
                    className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4"
                    onClick={cancelDiscard}
                >
                    <div
                        className="bg-white rounded-xl p-6 max-w-md w-full shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-red-100 rounded-lg">
                                    <AlertTriangle className="w-5 h-5 text-red-600" />
                                </div>
                                <h2 className="text-lg font-semibold text-gray-800">Discard Diagnosis?</h2>
                            </div>
                            <button
                                onClick={cancelDiscard}
                                className="p-1 text-gray-400 hover:text-gray-600 transition cursor-pointer"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <p className="text-sm text-gray-600 mb-6">
                            Are you sure you want to discard this diagnosis? This action cannot be undone and the results will be lost.
                        </p>
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={cancelDiscard}
                                className="px-4 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDiscard}
                                className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition cursor-pointer"
                            >
                                Discard
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={hideToast}
                />
            )}
        </>
    )
}
