import { useEffect } from "react"
import { toast } from 'react-toastify'

export const useOfflineError = () => {
    useEffect(() => {
        const handleOfflineError = () => toast.error('لطفا اتصال اینترنت خود را برسی کنید')
        window.addEventListener('offline', handleOfflineError)
        return () => window.removeEventListener('offline', handleOfflineError)
    }, [])
}