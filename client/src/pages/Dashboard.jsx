import Header from "../components/layout/Header"
import Footer from "../components/layout/Footer"
import OverviewCard from "../components/dashboard/OverviewCard"
import Button from "../components/common/Button"
import DetectionCard from "../components/dashboard/DetectionCard"
import UploadImageModal from "../components/UploadImageModal"
import { Leaf, Worm, BadgePercent, History, Camera } from "lucide-react"
import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { API_BASE } from "../utils/api"

export default function Dashboard() {
    const navigate = useNavigate()
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [diagnoses, setDiagnoses] = useState([])
    const [filteredDiagnoses, setFilteredDiagnoses] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [historyTabs, setHistoryTabs] = useState([
        {
            tabName: "All Scans",
            filter: "all",
            on: true
        },
        {
            tabName: "Diseased",
            filter: "diseased",
            on: false
        },
        {
            tabName: "Healthy",
            filter: "healthy",
            on: false
        }
    ])

    // Fetch user's diagnoses
    useEffect(() => {
        fetchDiagnoses()
    }, [])

    // Filter diagnoses when tab changes
    useEffect(() => {
        const activeTab = historyTabs.find(tab => tab.on)
        filterDiagnoses(activeTab?.filter || 'all')
    }, [diagnoses, historyTabs])

    async function fetchDiagnoses() {
        try {
            const user = JSON.parse(localStorage.getItem('user'))
            console.log('Fetching diagnoses for user:', user)
            
            if (!user?.id) {
                console.log('No user found in localStorage')
                setIsLoading(false)
                return
            }

            const response = await fetch(`${API_BASE}/api/diagnoses/${user.id}`)
            const data = await response.json()
            
            console.log('Diagnoses response:', data)
            
            if (data.success) {
                console.log('Setting diagnoses:', data.data)
                setDiagnoses(data.data)
            } else {
                console.error('Failed to fetch diagnoses:', data.error)
            }
        } catch (error) {
            console.error('Failed to fetch diagnoses:', error)
        } finally {
            setIsLoading(false)
        }
    }

    function filterDiagnoses(filter) {
        console.log('Filtering diagnoses with filter:', filter)
        console.log('Total diagnoses:', diagnoses.length)
        
        if (filter === 'all') {
            setFilteredDiagnoses(diagnoses)
        } else if (filter === 'diseased') {
            const filtered = diagnoses.filter(d => d.has_leaf && d.disease && d.disease !== 'None')
            console.log('Diseased filtered:', filtered.length)
            setFilteredDiagnoses(filtered)
        } else if (filter === 'healthy') {
            const filtered = diagnoses.filter(d => !d.has_leaf || d.disease === 'None')
            console.log('Healthy filtered:', filtered.length)
            setFilteredDiagnoses(filtered)
        }
    }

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

    function handleUpload(imageFile) {
        console.log('Uploaded image:', imageFile)
        setIsModalOpen(false)
        // Navigate to Detect page with image data
        navigate('/detect', { state: { imageFile } })
    }

    const historyTabsElements = historyTabs.map((historyTab, index) => <li key={index} className={`cursor-pointer px-2 py-1 rounded-full transition ${historyTab.on ? "bg-white hover:bg-white/80" : "hover:bg-gray-500/10"} ${historyTab.on ? "" : "text-gray-600 hover:text-gray-800"}`} onClick={() => chooseTab(historyTab.tabName)}>{historyTab.tabName}</li>)

    // Calculate stats
    const totalScans = diagnoses.length
    const healthyPlants = diagnoses.filter(d => !d.has_leaf || d.disease === 'None').length
    const diseasedPlants = diagnoses.filter(d => d.has_leaf && d.disease && d.disease !== 'None').length
    
    // Calculate average confidence, excluding null/NaN values
    const validConfidences = diagnoses
        .map(d => parseFloat(d.confidence))
        .filter(conf => !isNaN(conf) && conf !== null)
    const avgConfidence = validConfidences.length > 0
        ? Math.round(validConfidences.reduce((sum, conf) => sum + conf, 0) / validConfidences.length) + '%'
        : '0%'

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
                                dataNumber={totalScans.toString()}
                            />
                            <OverviewCard
                                dataName="Healthy Plants"
                                dataIcon={<Leaf size={16}/>}
                                dataColor="text-green-600"
                                dataNumber={healthyPlants.toString()}
                            />
                            <OverviewCard
                                dataName="Diseased Plants"
                                dataIcon={<Worm size={16}/>}
                                dataColor="text-red-600"
                                dataNumber={diseasedPlants.toString()}
                            />
                            <OverviewCard
                                dataName="Avg. Confidence"
                                dataIcon={<BadgePercent size={16}/>}
                                dataColor="text-blue-600"
                                dataNumber={avgConfidence}
                            />
                        </div>
                    </div>

                    {/* Start detecting */}
                    <div className="my-8 bg-linear-to-br from-green-50 to-blue-50 border border-green-200 rounded-xl p-6 flex sm:flex-row justify-between sm:items-center items-start flex-col gap-4">
                        <div className="">
                            <h2 className="text-xl font-medium">Start New Detection</h2>
                            <p className="mt-2 text-gray-600">Upload a plant image to check for diseases</p>
                        </div>
                        <div onClick={() => setIsModalOpen(true)} className="cursor-pointer">
                            <Button
                                buttonName="New detection"
                                buttonIcon={<Camera size={16}/>}
                                textColor="text-white"
                                bgColor="bg-green-600"
                                hoverBgColor="hover:bg-green-700"
                                moreOptions="text-sm font-medium"
                            />
                        </div>
                    </div>

                    {/* History */}
                    <div className="my-8 flex flex-col">
                        {/* Filters */}
                        <ul className="rounded-full bg-gray-200 w-fit flex flex-row p-1 text-sm font-medium gap-1">
                            {historyTabsElements}
                        </ul>

                        {/* Past Detections */}
                        <div className="mt-8 grid xl:grid-cols-4 lg:grid-cols-3 sm:grid-cols-2 grid-cols-1 sm:gap-8 gap-4">
                            {isLoading ? (
                                <p className="text-gray-600 col-span-full text-center py-8">Loading your diagnoses...</p>
                            ) : filteredDiagnoses.length === 0 ? (
                                <p className="text-gray-600 col-span-full text-center py-8">No diagnoses found. Start by uploading a plant image!</p>
                            ) : (
                                filteredDiagnoses.map((diagnosis) => (
                                    <DetectionCard
                                        key={diagnosis.id}
                                        name={diagnosis.disease || 'No Disease'}
                                        intensity={diagnosis.severity || 'N/A'}
                                        date={new Date(diagnosis.created_at).toLocaleString('en-US', {
                                            month: 'short',
                                            day: '2-digit',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            hour12: true
                                        })}
                                        image={diagnosis.image_url}
                                        percent={`${diagnosis.confidence}` || 'N/A'}
                                    />
                                ))
                            )}
                        </div>
                    </div>
                </section>
            </main>
            <Footer />

            <UploadImageModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onUpload={handleUpload}
            />
        </>
    )
}