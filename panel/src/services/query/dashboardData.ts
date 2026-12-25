import { useQuery } from "@tanstack/react-query"
import { getDashboardData } from "../dashboardChart"

export const useDashboardDataQuery = () => {
    return useQuery({
        queryKey: ['dashboard'],
        queryFn: () => getDashboardData()
    })
}