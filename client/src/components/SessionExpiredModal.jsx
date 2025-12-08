import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { AlertTriangle } from 'lucide-react'

export default function SessionExpiredModal() {
    const { sessionExpired, clearExpiredNotification } = useAuth()
    const navigate = useNavigate()

    useEffect(() => {
        if (sessionExpired) {
            // Auto-clear notification after showing
            const timer = setTimeout(() => {
                clearExpiredNotification()
            }, 5000)
            return () => clearTimeout(timer)
        }
    }, [sessionExpired, clearExpiredNotification])

    const handleLogin = () => {
        clearExpiredNotification()
        navigate('/login')
    }

    const handleDismiss = () => {
        clearExpiredNotification()
    }

    if (!sessionExpired) return null

    return (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-xl">
                <div className="flex items-center gap-3 mb-4">
                    <AlertTriangle className="text-yellow-600" size={24} />
                    <h2 className="text-lg font-semibold">Session Expired</h2>
                </div>
                <p className="text-sm text-gray-600 mb-6">
                    Your session has expired for security reasons. Please log in again to continue using PlantAid.
                </p>
                <div className="flex gap-3 justify-end">
                    <button
                        onClick={handleDismiss}
                        className="px-4 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm font-medium rounded-lg transition cursor-pointer"
                    >
                        Dismiss
                    </button>
                    <button
                        onClick={handleLogin}
                        className="px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition cursor-pointer"
                    >
                        Log In
                    </button>
                </div>
            </div>
        </div>
    )
}
