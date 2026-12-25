import { useQuery } from "@tanstack/react-query"
import { getDashboardChartData } from "../dashboardChart"
import { DASHBOARD_CHART_NAME } from "../../utils/constants"

export const useDashboardChartQuery = (chartName: DASHBOARD_CHART_NAME) => {
    return useQuery({
        queryKey: ['dashboard-chart', chartName],
        queryFn: () => getDashboardChartData(chartName),
        
    })
}