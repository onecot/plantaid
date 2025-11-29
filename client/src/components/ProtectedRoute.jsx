import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function ProtectedRoute({ children }) {
	const { user, session, loading } = useAuth()

	if (loading) {
		return <div className="flex items-center justify-center min-h-screen">Loading...</div>
	}

	if (!user || !session) {
		return <Navigate to="/login" replace />
	}

	return children
}
