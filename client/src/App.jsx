import { useState, useEffect } from 'react'

import { Routes, Route, Navigate } from "react-router"
import Home from "./pages/Home"
import AuthLayout from "./pages/AuthLayout"
import LogIn from "./components/auth/LogIn"
import SignUp from "./components/auth/SignUp"
import ProtectedRoute from "./components/ProtectedRoute"
import NotFound from "./pages/NotFound"
import Dashboard from "./pages/Dashboard"
import Detect from "./pages/Detect"
import SessionExpiredModal from "./components/SessionExpiredModal"
import { useAuth } from "./contexts/AuthContext"

function HomeRedirect() {
	const { user, session } = useAuth()
	
	// If logged in, show dashboard at root
	if (user && session) {
		return (
			<ProtectedRoute>
				<Dashboard />
			</ProtectedRoute>
		)
	}
	
	// Otherwise show home page
	return <Home />
}

export default function App() {
	return (
		<>
			<SessionExpiredModal />
			<Routes>
				{/* Home - redirects to dashboard if logged in */}
				<Route path="/" element={<HomeRedirect />} />

				{/* Auth routes */}
				<Route element={<AuthLayout />}>
					<Route path="/login" element={<LogIn />} />
					<Route path="/signup" element={<SignUp />} />
				</Route>
		
				{/* Protected routes */}
				<Route path="/detect" element={
					<ProtectedRoute>
						<Detect />
					</ProtectedRoute>
				} />

				{/* 404 - Must be last */}
				<Route path="*" element={<NotFound />} />
			</Routes>
		</>
  	)
}
