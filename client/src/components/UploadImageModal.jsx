import { useState, useRef } from 'react'
import { X, Upload, Image as ImageIcon } from 'lucide-react'

export default function UploadImageModal({ isOpen, onClose, onUpload }) {
    const [dragActive, setDragActive] = useState(false)
    const [selectedImage, setSelectedImage] = useState(null)
    const [preview, setPreview] = useState(null)
    const fileInputRef = useRef(null)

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
        // Validate that it's an image
        if (!file.type.startsWith('image/')) {
            alert('Please upload an image file')
            return
        }

        setSelectedImage(file)
        
        // Create preview
        const reader = new FileReader()
        reader.onloadend = () => {
            setPreview(reader.result)
        }
        reader.readAsDataURL(file)
    }

    function handleUploadClick() {
        if (selectedImage) {
            onUpload(selectedImage)
            handleClose()
        }
    }

    function handleClose() {
        setSelectedImage(null)
        setPreview(null)
        setDragActive(false)
        onClose()
    }

    function openFileDialog() {
        fileInputRef.current?.click()
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-800">Upload Image for Detection</h2>
                    <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 transition cursor-pointer">
                        <X size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    {/* Upload Area */}
                    <div
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                        onClick={openFileDialog}
                        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                            dragActive 
                                ? 'border-green-500 bg-green-50' 
                                : 'border-gray-300 hover:border-green-400 hover:bg-gray-50'
                        }`}
                    >
                        {preview ? (
                            <div className="space-y-4">
                                <img 
                                    src={preview} 
                                    alt="Preview" 
                                    className="max-h-48 mx-auto rounded-lg object-contain"
                                />
                                <p className="text-sm text-gray-600 truncate" title={selectedImage?.name}>{selectedImage?.name}</p>
                                <p className="text-xs text-gray-500">Click to change image</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <Upload size={48} className="mx-auto text-gray-400" />
                                <div>
                                    <p className="text-gray-700 font-medium">
                                        Click to browse or drag and drop
                                    </p>
                                    <p className="text-sm text-gray-500 mt-1">
                                        PNG, JPG, JPEG, GIF up to 10MB
                                    </p>
                                </div>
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

                {/* Footer */}
                <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
                    <button
                        onClick={handleClose}
                        className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition cursor-pointer"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleUploadClick}
                        disabled={!selectedImage}
                        className={`px-4 py-2 rounded-lg transition ${
                            selectedImage
                                ? 'bg-green-600 hover:bg-green-700 text-white'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                    >
                        Upload & Detect
                    </button>
                </div>
            </div>
        </div>
    )
}
