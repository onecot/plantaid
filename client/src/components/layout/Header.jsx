import { Leaf, Menu } from "lucide-react"
import { Link } from "react-router"

export default function Header() {
    return (
        <div className="fixed w-full">
            <header className="border-b border-gray-200 bg-white/60 backdrop-blur">
                <nav className="flex flex-row justify-between items-center py-2 px-8">
                    <Link className="flex flex-row items-center text-lg hover:cursor-pointer" to="/">
                        <Leaf className="text-green-600"/>
                        <span className="ml-2 text-lg">PlantAid</span>
                    </Link>
                    <div className="flex flex-row items-center text-md">
                        <Link to="/" className="sm:block hidden px-4 py-2 hover:bg-gray-100 rounded-lg transition-colors">About</Link>
                        <Link to="/" className="sm:block hidden px-4 py-2 hover:bg-gray-100 rounded-lg transition-colors">Solution</Link>
                        <Link to="/" className="sm:block hidden px-4 py-2 hover:bg-gray-100 rounded-lg transition-colors">Contact</Link>
                        <Menu size={36} className="ml-4 p-2 hover:bg-gray-100 hover:cursor-pointer rounded-lg transition-colors" />
                    </div>
                </nav>
            </header>
        </div>
    )
}