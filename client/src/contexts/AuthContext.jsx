import { useState, useEffect } from 'react'
import { apiFetch } from '../utils/api'
import { AuthContext } from './useAuth'

export function AuthProvider({ children }) {
	const [user, setUser] = useState(null)
	const [session, setSession] = useState(null)
	const [loading, setLoading] = useState(true)
	const [sessionExpired, setSessionExpired] = useState(false)


	const logout = () => {
		setUser(null)
		setSession(null)
		setSessionExpired(false)
		localStorage.removeItem('user')
		localStorage.removeItem('session')
	}

	// Restore the saved session on page load
	useEffect(() => {
		let cancelled = false

		function expireSession() {
			logout()
			setSessionExpired(true)
		}

		async function init() {
			const storedUser = localStorage.getItem('user')
			const storedSession = localStorage.getItem('session')
			if (storedUser && storedSession) {
				try {
					const parsedUser = JSON.parse(storedUser)
					const parsedSession = JSON.parse(storedSession)
					const expiresAt = parsedSession?.expires_at

					if (!parsedSession?.access_token) {
						logout()
					} else if (expiresAt && expiresAt * 1000 < Date.now()) {
						expireSession()
					} else {
						setSession(parsedSession)
						setUser(parsedUser)

						// Get the latest profile and check that the token still works
						try {
							const response = await apiFetch('/api/auth/me')
							if (cancelled) return
							if (response.ok) {
								const data = await response.json()
								setUser(data.user)
								localStorage.setItem('user', JSON.stringify(data.user))
							} else if (response.status === 401) {
								expireSession()
							}
						} catch (err) {
							// Network error - keep existing session
							console.error('Failed to refresh user session:', err)
						}
					}
				} catch {
					// Invalid stored data - clear it
					logout()
				}
			}
			if (!cancelled) setLoading(false)
		}
		init()
		return () => { cancelled = true }
	}, [])

	const login = (userData, sessionData) => {
		setUser(userData)
		setSession(sessionData)
		setSessionExpired(false)
		localStorage.setItem('user', JSON.stringify(userData))
		localStorage.setItem('session', JSON.stringify(sessionData))
	}

	const clearExpiredNotification = () => {
		setSessionExpired(false)
	}

	// Update user data (for profile changes)
	const updateUser = (updates) => {
		const updatedUser = {
			...user,
			user_metadata: {
				...user?.user_metadata,
				...updates,
			},
		}
		setUser(updatedUser)
		localStorage.setItem('user', JSON.stringify(updatedUser))
	}

	return (
		<AuthContext.Provider value={{ user, session, loading, sessionExpired, login, logout, clearExpiredNotification, updateUser }}>
			{children}
		</AuthContext.Provider>
	)
}
