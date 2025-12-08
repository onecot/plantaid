import { useEffect, useState } from 'react'
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react'

const TOAST_TYPES = {
    success: {
        icon: CheckCircle,
        bgColor: 'bg-green-50',
        borderColor: 'border-green-200',
        iconColor: 'text-green-600',
        textColor: 'text-green-800'
    },
    error: {
        icon: AlertCircle,
        bgColor: 'bg-red-50',
        borderColor: 'border-red-200',
        iconColor: 'text-red-600',
        textColor: 'text-red-800'
    },
    warning: {
        icon: AlertTriangle,
        bgColor: 'bg-yellow-50',
        borderColor: 'border-yellow-200',
        iconColor: 'text-yellow-600',
        textColor: 'text-yellow-800'
    },
    info: {
        icon: Info,
        bgColor: 'bg-blue-50',
        borderColor: 'border-blue-200',
        iconColor: 'text-blue-600',
        textColor: 'text-blue-800'
    }
}

export default function Toast({ message, type = 'info', onClose, duration = 4000 }) {
    const config = TOAST_TYPES[type] || TOAST_TYPES.info
    const Icon = config.icon

    useEffect(() => {
        if (duration > 0) {
            const timer = setTimeout(() => {
                onClose()
            }, duration)
            return () => clearTimeout(timer)
        }
    }, [duration, onClose])

    return (
        <div className={`fixed top-24 right-4 z-50 max-w-sm w-full animate-slide-in`}>
            <div className={`${config.bgColor} ${config.borderColor} border rounded-lg shadow-lg p-4 flex items-start gap-3`}>
                <Icon size={20} className={`${config.iconColor} flex-shrink-0 mt-0.5`} />
                <p className={`${config.textColor} text-sm flex-1`}>{message}</p>
                <button
                    onClick={onClose}
                    className={`${config.iconColor} hover:opacity-70 transition flex-shrink-0 cursor-pointer`}
                >
                    <X size={18} />
                </button>
            </div>
        </div>
    )
}

// Custom hook for managing toast state
export function useToast() {
    const [toast, setToast] = useState(null)

    const showToast = (message, type = 'info') => {
        setToast({ message, type })
    }

    const hideToast = () => {
        setToast(null)
    }

    return { toast, showToast, hideToast }
}
