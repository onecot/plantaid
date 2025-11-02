import { Outlet } from "react-router"
import Header from "../components/layout/Header"

export default function AuthLayout() {
    return (
        <>
            <Header />
            <main className="h-screen bg-linear-to-br from-green-50 to-blue-50 flex items-center justify-center">
                <section className="p-8 border border-gray-200 rounded-xl bg-white w-110 flex flex-col items-center">
                    <Outlet />
                </section>
            </main>
        </>
    )
}