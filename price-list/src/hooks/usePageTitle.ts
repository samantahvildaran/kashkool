import { useEffect } from "react"

export const usePageTitle = (pageTitle: string): void => {
    useEffect(() => {
        document.title = pageTitle

        return () => {
            document.title = ""
        }
    }, [pageTitle])
}