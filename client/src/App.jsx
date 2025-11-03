import { Routes, Route } from "react-router"
import Home from "./pages/Home"
import AuthLayout from "./pages/AuthLayout"
import LogIn from "./components/auth/LogIn"
import SignUp from "./components/auth/SignUp"
import NotFound from "./pages/NotFound"
import Dashboard from "./pages/Dashboard"

export default function App() {
	return (
		<>
			<Routes>
				{/* Home */}
				<Route path="/" element={<Home />} />

				{/* Auth routes */}
				<Route element={<AuthLayout />}>
					<Route path="/login" element={<LogIn />} />
					<Route path="/signup" element={<SignUp />} />
				</Route>

				{/* Protected routes */}
      			<Route path="dashboard" element={<Dashboard />} />
      			{/* <Route path="detect" element={<Detect />} /> */}

				{/* 404 - Must be last */}
				<Route path="*" element={<NotFound />} />
			</Routes>
		</>
  	)
}
