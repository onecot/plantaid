import { Routes, Route } from "react-router"
import Home from "./pages/Home"
import AuthLayout from "./pages/AuthLayout"
import LogIn from "./pages/LogIn"
import SignUp from "./pages/SignUp"
import Header from "./components/layout/Header"
import Footer from "./components/layout/Footer"

export default function App() {
	return (
		<>
		<Header />
		<Routes>
			<Route path="/" element={<Home />} />
			<Route element={<AuthLayout />}>
				<Route path="/login" element={<LogIn />} />
				<Route path="/signup" element={<SignUp />} />
			</Route>
		</Routes>
		{/* <Footer /> */}
		</>
  	)
}
