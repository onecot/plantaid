export default function DetectionCard(props) {
    // Determine severity badge color
    const getSeverityColor = () => {
        if (props.intensity === 'No severity') return 'bg-gray-100 text-gray-600'
        if (props.intensity === 'Low') return 'bg-green-100 text-green-700'
        if (props.intensity === 'Medium') return 'bg-yellow-100 text-yellow-700'
        if (props.intensity === 'High') return 'bg-red-100 text-red-700'
        return 'bg-gray-100 text-gray-600' // Default
    }

    return (
        <div className="overflow-hidden border border-gray-200 rounded-xl bg-white hover:shadow-xl transition-all flex sm:flex-col flex-row">
            <img className="sm:max-h-40 h-full max-h-29 sm:w-full w-40 object-cover sm:border-b sm:border-r-0 border-r border-gray-200" src={props.image} alt="plant" />
            <div className="p-4 grow"> { /* Detection information */}
                <div className="flex flex-row justify-between items-center font-medium">
                    <p className="sm:text-lg">{props.name}</p>
                    <p className={`px-2 py-1 rounded-md text-xs ${getSeverityColor()}`}>{props.intensity}</p>
                </div>
                <p className="mt-1 sm:text-sm text-xs text-gray-600">{props.date}</p>
                <div className="mt-4 flex flex-row justify-between items-center">
                    <p className="text-sm text-gray-600">Confidence</p>
                    <p className="font-medium">{props.percent}</p>
                </div>
            </div>
        </div>
    )
}