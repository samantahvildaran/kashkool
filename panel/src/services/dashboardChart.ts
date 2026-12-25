import { API_ENDPOINTS } from "./api/apiEndpoints"
import axiosInstance from "./api/axiosConfig"
import { DASHBOARD_CHART_NAME } from "../utils/constants"


export const getDashboardChartData = async (
    chartName: DASHBOARD_CHART_NAME
): Promise<any[]> => {
    const response = await axiosInstance.get(`${API_ENDPOINTS.DASHBOARD}?chart=${chartName}`)
    return response.data.data.chart
}

export const getDashboardData = async (): Promise<any> => {
    const response = await axiosInstance.get(API_ENDPOINTS.DASHBOARD)
    return response.data.data
}