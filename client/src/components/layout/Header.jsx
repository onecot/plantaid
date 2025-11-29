import { Leaf, Menu, LogOut, User } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import { useState, useEffect, useRef } from "react"
import { useAuth } from '../../contexts/AuthContext'

export default function Header() {
    const [isLog, setIsLog] = useState(false)
    const [open, setOpen] = useState(false)
    const dropdownRef = useRef(null)
    const { user, session, logout } = useAuth()

    const navigate = useNavigate()

    useEffect(() => {
        if (user && session) {
            setIsLog(true)
        } else {
            setIsLog(false)
        }
    }, [user, session])

    // Close dropdown on outside click or Escape key
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setOpen(false)
            }
        }

        function handleEscKey(event) {
            if (event.key === 'Escape') {
                setOpen(false)
            }
        }

        if (open) {
            document.addEventListener('mousedown', handleClickOutside)
            document.addEventListener('keydown', handleEscKey)
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
            document.removeEventListener('keydown', handleEscKey)
        }
    }, [open])

    async function handleLogOut() {
        try {
            const authApiUrl = import.meta.env.DEV ? 'http://localhost:3000' : 'https://plant-aid-server-peach.vercel.app'
            await fetch(`${authApiUrl}/api/auth/logout`, { method: 'POST' })
            
            // Clear local session using AuthContext
            logout()
            console.log("Log out successfully")
        } catch(e) {
            console.log(e.message)
        } finally {
            setOpen(false)
            navigate("/")
        }
    }

    function toggleDropdown() {
        setOpen(prev => !prev)
    }

    function closeDropdown() {
        setOpen(false)
    }

    return (
        <div className="fixed w-full">
            <header className="border-b border-gray-200 bg-white/60 backdrop-blur">
                <nav className="flex flex-row justify-between items-center py-2 px-8">
                    <Link className="flex flex-row items-center text-lg hover:cursor-pointer" to="/">
                        <Leaf className="text-green-600"/>
                        <span className="ml-2 text-lg">PlantAid</span>
                    </Link>
                    <div className="flex flex-row items-center text-md">
                        {/* Show navigation for guests; show display name for logged-in users */}
                        {!isLog && (
                            <>
                                <Link to="/" className="sm:block hidden px-4 py-2 hover:bg-gray-100 rounded-lg transition-colors">About</Link>
                                <Link to="/" className="sm:block hidden px-4 py-2 hover:bg-gray-100 rounded-lg transition-colors">Solution</Link>
                                <Link to="/" className="sm:block hidden px-4 py-2 hover:bg-gray-100 rounded-lg transition-colors">Contact</Link>
                            </>
                        )}
                        {isLog && (
                            <div ref={dropdownRef} className="relative hidden sm:block">
                                <button onClick={toggleDropdown} className="px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors flex flex-row items-center gap-2 cursor-pointer">
                                    <User size={16} className="text-green-600" />
                                    <span>{user?.user_metadata?.display_name || user?.user_metadata?.full_name || user?.email}</span>
                                </button>
                                {open && (
                                    <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-md py-2 z-50">
                                        <Link onClick={closeDropdown} to="/" className="block px-4 py-2 text-sm hover:bg-gray-50 transition-colors">Dashboard</Link>
                                        <Link onClick={closeDropdown} to="/profile" className="block px-4 py-2 text-sm hover:bg-gray-50 transition-colors">Profile</Link>
                                        <button onClick={handleLogOut} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors flex flex-row items-center gap-2 cursor-pointer">
                                            <LogOut size={14} />
                                            Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                        {/* <Button
                            buttonName="Log out"
                            buttonIcon={<LogOut size={12}/>}
                            textColor="text-white"
                            bgColor="bg-green-600"
                            bgHover="hover:bg-green-700"
                            /> */}
                        {/* Logout moved into dropdown; keep mobile version */}
                        { isLog &&
                        <button onClick={handleLogOut} className="sm:hidden px-3 py-2 hover:bg-green-100 rounded-lg transition-colors flex flex-row gap-2 items-center cursor-pointer">
                            <LogOut size={16}/>
                            <span>Logout</span>
                        </button> }
                        <Menu size={36} className="sm:hidden ml-4 p-2 hover:bg-gray-100 hover:cursor-pointer rounded-lg transition-colors" />
                    </div>
                </nav>
            </header>
        </div>
    )
}