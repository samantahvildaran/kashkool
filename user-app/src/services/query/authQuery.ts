import { useQuery } from "@tanstack/react-query"
import { aboutUs, authCheck } from "../auth/authService"

export const useAuthQuery = () => {
    return useQuery({
        queryKey: ['auth'],
        queryFn: authCheck
    })
}

export const useAboutUsQuery = () => {
    return useQuery({
        queryKey: ['about-us'],
        queryFn: aboutUs
    })
}