import { Leaf, User, Mail, Lock } from "lucide-react"
import { Link } from "react-router"

export default function SignUp() {
    return (
        <>
            <div className="flex flex-row items-center justify-center">
                <Leaf className="text-green-600" /><span className="ml-2 text-xl">PlantAid</span>
            </div>
            <p className="mt-2 text-gray-600">Create your account</p>
            <form action="" method="post" className="mt-8  sm:max-w-none max-w-100 w-full">
                <label className="block text-sm font-medium" htmlFor="name">Full name</label>
                <div className="relative">
                    <User className="absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-400" size={15} />
                    <input className="block w-full bg-gray-100 rounded-lg mt-1 h-9 pl-10 pr-4 text-sm transition" type="name" name="name" id="name" placeholder="Nguyen Van A" required />
                </div>
                <label className="block text-sm font-medium mt-4" htmlFor="email">Email</label>
                <div className="relative">
                    <Mail className="absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-400" size={15} />
                    <input className="block w-full bg-gray-100 rounded-lg mt-1 h-9 pl-10 pr-4 text-sm transition" type="email" name="email" id="email" placeholder="your@email.com" required />
                </div>
                <label className="block text-sm font-medium mt-4" htmlFor="password">Password</label>
                <div className="relative">
                    <Lock className="absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-400" size={15} />
                    <input className="block w-full bg-gray-100 rounded-lg mt-1 h-9 pl-10 pr-4 text-sm transition" type="password" name="password" id="password" placeholder="••••••••" required />
                </div>
                <label className="block text-sm font-medium mt-4" htmlFor="confirm-password">Confirm Password</label>
                <div className="relative">
                    <Lock className="absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-400" size={15} />
                    <input className="block w-full bg-gray-100 rounded-lg mt-1 h-9 pl-10 pr-4 text-sm transition" type="confirm-password" name="confirm-password" id="confirm-password" placeholder="••••••••" required />
                </div>
                <input className="cursor-pointer mt-8 w-full bg-green-600 hover:bg-green-700 transition text-white text-sm font-medium h-9 rounded-lg" type="submit" value="Sign up" />
            </form>
            <p className="text-sm mt-8">Already have an account? <Link to="/login" className="text-sm text-green-600 font-medium hover:underline">Log in</Link></p>
        </>
    )
}