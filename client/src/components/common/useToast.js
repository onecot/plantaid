import { useCallback, useState } from 'react'

// Custom hook for managing toast state
export function useToast() {
    const [toast, setToast] = useState(null)

    const showToast = useCallback((message, type = 'info') => {
        setToast({ message, type })
    }, [])

    const hideToast = useCallback(() => {
        setToast(null)
    }, [])

    return { toast, showToast, hideToast }
}
