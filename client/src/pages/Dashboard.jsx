import Header from "../components/layout/Header"
import Footer from "../components/layout/Footer"
import OverviewCard from "../components/dashboard/OverviewCard"
import Button from "../components/common/Button"
import DetectionCard from "../components/dashboard/DetectionCard"
import { Leaf, Worm, BadgePercent, History, Camera } from "lucide-react"
import { useState } from "react"

export default function Dashboard() {
    const [historyTabs, setHistoryTabs] = useState([
        {
            tabName: "All Scans",
            on: true
        },
        {
            tabName: "Diseased",
            on: false
        },
        {
            tabName: "Healthy",
            on: false
        }
    ])

    function chooseTab(tabName) {
        setHistoryTabs(prevHistoryTabs => prevHistoryTabs.map(thisTab =>
            {
                if(thisTab.tabName === tabName) { 
                    thisTab.on = true
                } else {
                    thisTab.on = false
                }
                return thisTab
            })
        )
    }

    const historyTabsElements = historyTabs.map((historyTab, index) => <li key={index} className={`cursor-pointer px-2 py-1 rounded-full transition ${historyTab.on ? "bg-white hover:bg-white/80" : "hover:bg-gray-500/10"} ${historyTab.on ? "" : "text-gray-600 hover:text-gray-800"}`} onClick={() => chooseTab(historyTab.tabName)}>{historyTab.tabName}</li>)

    return (
        <>
            <Header />
            <main className="bg-gray-50 pt-30 pb-16">
                <section className="xl:w-6xl lg:w-4xl lg:px-0 md:w-full md:px-16 px-4 mx-auto">

                    {/* Overview */}
                    <div className="mb-8">
                        <h1 className="text-4xl font-medium">Dashboard</h1>
                        <p className="mt-2 text-gray-600">Welcome back! Here's your plant health overview.</p>
                        <div className="mt-8 grid lg:grid-cols-4 grid-cols-2 gap-4">
                            <OverviewCard
                                dataName="Total Scans"
                                dataIcon={<History size={16}/>}
                                dataNumber="20"
                            />
                            <OverviewCard
                                dataName="Healthy Plants"
                                dataIcon={<Leaf size={16}/>}
                                dataColor="text-green-600"
                                dataNumber="12"
                            />
                            <OverviewCard
                                dataName="Diseased Plants"
                                dataIcon={<Worm size={16}/>}
                                dataColor="text-red-600"
                                dataNumber="8"
                            />
                            <OverviewCard
                                dataName="Avg. Confidence"
                                dataIcon={<BadgePercent size={16}/>}
                                dataColor="text-blue-600"
                                dataNumber="98%"
                            />
                        </div>
                    </div>

                    {/* Start detecting */}
                    <div className="my-8 bg-linear-to-br from-green-50 to-blue-50 border border-green-200 rounded-xl p-6 flex sm:flex-row justify-between sm:items-center items-start flex-col gap-4">
                        <div className="">
                            <h2 className="text-xl font-medium">Start New Detection</h2>
                            <p className="mt-2 text-gray-600">Upload a plant image to check for diseases</p>
                        </div>
                        <Button
                            buttonName="New detection"
                            buttonIcon={<Camera size={16}/>}
                            textColor="text-white"
                            bgColor="bg-green-600"
                            hoverBgColor="hover:bg-green-700"
                            moreOptions="text-sm font-medium"
                        />
                    </div>

                    {/* History */}
                    <div className="my-8 flex flex-col">
                        {/* Filters */}
                        <ul className="rounded-full bg-gray-200 w-fit flex flex-row p-1 text-sm font-medium gap-1">
                            {historyTabsElements}
                        </ul>

                        {/* Past Detections */}
                        <div className="mt-8 grid xl:grid-cols-4 lg:grid-cols-3 sm:grid-cols-2 grid-cols-1 sm:gap-8 gap-4">
                            {/* DetectionCard */}
                            <DetectionCard
                                name="Powdery Mildew"
                                intensity="High"
                                date="Nov 03, 2025, 08:28 PM"
                                image="https://fvcsxltphzfjnxsrakkz.supabase.co/storage/v1/object/sign/make-b7fff76e-plant-images/abb552a2-54ff-4bc2-be10-19a096db29ef/1761214805111.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV85MDY2NzQxYi04NjE1LTQ1MTgtODI2ZS05ZmMzMDM1OThiY2EiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJtYWtlLWI3ZmZmNzZlLXBsYW50LWltYWdlcy9hYmI1NTJhMi01NGZmLTRiYzItYmUxMC0xOWEwOTZkYjI5ZWYvMTc2MTIxNDgwNTExMS5qcGciLCJpYXQiOjE3NjEyMTQ4MDUsImV4cCI6MTc5Mjc1MDgwNX0.x9mHUDW6E96VsxXgBAOBEAp_i6F6EGKnD38su0beWzo"
                                percent="97%"
                            />
                            <DetectionCard
                                name="Early Blight"
                                intensity="High"
                                date="Nov 03, 2025, 08:30 PM"
                                image="https://fvcsxltphzfjnxsrakkz.supabase.co/storage/v1/object/sign/make-b7fff76e-plant-images/abb552a2-54ff-4bc2-be10-19a096db29ef/1761214727172.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV85MDY2NzQxYi04NjE1LTQ1MTgtODI2ZS05ZmMzMDM1OThiY2EiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJtYWtlLWI3ZmZmNzZlLXBsYW50LWltYWdlcy9hYmI1NTJhMi01NGZmLTRiYzItYmUxMC0xOWEwOTZkYjI5ZWYvMTc2MTIxNDcyNzE3Mi5qcGciLCJpYXQiOjE3NjEyMTQ3MjcsImV4cCI6MTc5Mjc1MDcyN30.9b-yL1s8Dbv-bFY6aXuwWkCciUnapmn9gwL5EEzHpXQ"
                                percent="98%"
                            />
                            <DetectionCard
                                name="Powdery Mildew"
                                intensity="High"
                                date="Nov 03, 2025, 08:28 PM"
                                image="https://fvcsxltphzfjnxsrakkz.supabase.co/storage/v1/object/sign/make-b7fff76e-plant-images/abb552a2-54ff-4bc2-be10-19a096db29ef/1761214805111.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV85MDY2NzQxYi04NjE1LTQ1MTgtODI2ZS05ZmMzMDM1OThiY2EiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJtYWtlLWI3ZmZmNzZlLXBsYW50LWltYWdlcy9hYmI1NTJhMi01NGZmLTRiYzItYmUxMC0xOWEwOTZkYjI5ZWYvMTc2MTIxNDgwNTExMS5qcGciLCJpYXQiOjE3NjEyMTQ4MDUsImV4cCI6MTc5Mjc1MDgwNX0.x9mHUDW6E96VsxXgBAOBEAp_i6F6EGKnD38su0beWzo"
                                percent="97%"
                            />
                            <DetectionCard
                                name="Early Blight"
                                intensity="High"
                                date="Nov 03, 2025, 08:30 PM"
                                image="https://fvcsxltphzfjnxsrakkz.supabase.co/storage/v1/object/sign/make-b7fff76e-plant-images/abb552a2-54ff-4bc2-be10-19a096db29ef/1761214727172.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV85MDY2NzQxYi04NjE1LTQ1MTgtODI2ZS05ZmMzMDM1OThiY2EiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJtYWtlLWI3ZmZmNzZlLXBsYW50LWltYWdlcy9hYmI1NTJhMi01NGZmLTRiYzItYmUxMC0xOWEwOTZkYjI5ZWYvMTc2MTIxNDcyNzE3Mi5qcGciLCJpYXQiOjE3NjEyMTQ3MjcsImV4cCI6MTc5Mjc1MDcyN30.9b-yL1s8Dbv-bFY6aXuwWkCciUnapmn9gwL5EEzHpXQ"
                                percent="98%"
                            />
                            <DetectionCard
                                name="Powdery Mildew"
                                intensity="High"
                                date="Nov 03, 2025, 08:28 PM"
                                image="https://fvcsxltphzfjnxsrakkz.supabase.co/storage/v1/object/sign/make-b7fff76e-plant-images/abb552a2-54ff-4bc2-be10-19a096db29ef/1761214805111.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV85MDY2NzQxYi04NjE1LTQ1MTgtODI2ZS05ZmMzMDM1OThiY2EiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJtYWtlLWI3ZmZmNzZlLXBsYW50LWltYWdlcy9hYmI1NTJhMi01NGZmLTRiYzItYmUxMC0xOWEwOTZkYjI5ZWYvMTc2MTIxNDgwNTExMS5qcGciLCJpYXQiOjE3NjEyMTQ4MDUsImV4cCI6MTc5Mjc1MDgwNX0.x9mHUDW6E96VsxXgBAOBEAp_i6F6EGKnD38su0beWzo"
                                percent="97%"
                            />
                            <DetectionCard
                                name="Early Blight"
                                intensity="High"
                                date="Nov 03, 2025, 08:30 PM"
                                image="https://fvcsxltphzfjnxsrakkz.supabase.co/storage/v1/object/sign/make-b7fff76e-plant-images/abb552a2-54ff-4bc2-be10-19a096db29ef/1761214727172.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV85MDY2NzQxYi04NjE1LTQ1MTgtODI2ZS05ZmMzMDM1OThiY2EiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJtYWtlLWI3ZmZmNzZlLXBsYW50LWltYWdlcy9hYmI1NTJhMi01NGZmLTRiYzItYmUxMC0xOWEwOTZkYjI5ZWYvMTc2MTIxNDcyNzE3Mi5qcGciLCJpYXQiOjE3NjEyMTQ3MjcsImV4cCI6MTc5Mjc1MDcyN30.9b-yL1s8Dbv-bFY6aXuwWkCciUnapmn9gwL5EEzHpXQ"
                                percent="98%"
                            />
                        </div>
                    </div>
                </section>
            </main>
            <Footer />
        </>
    )
}