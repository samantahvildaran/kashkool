import { AxiosResponse } from "axios"
import { API_ENDPOINTS } from "../api/apiEndpoints"
import axiosInstance from "../api/axiosConfig"
import { CalculateProductPricesDTO, CalculateProductPricesRequest } from "../dto/calculate-product-price.dto"

export const calculateAdminProductPrice = async (priceData: CalculateProductPricesRequest): Promise<CalculateProductPricesDTO> => {
    const response: AxiosResponse<CalculateProductPricesDTO> = await axiosInstance.post(API_ENDPOINTS.CALCULATE_ADMIN_PRODUCT_PRICE, priceData)
    return response.data
}

// any becuaes
export const updateAdminProductPrice = async (activeMember: "representative" | "user"): Promise<any> => {
    const response: AxiosResponse<any> = await axiosInstance.post(activeMember === "representative" ? API_ENDPOINTS.REPRESENTATIVE : API_ENDPOINTS.USER_COIN_PRICE)
    return response.data
}