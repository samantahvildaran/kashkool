import { AxiosResponse } from "axios"
import axiosInstance from "../api/axiosConfig"
import { API_ENDPOINTS } from "../api/apiEndpoints"
import { AdminProductPriceDTO } from "../dto/admin-product-price.dto"

// Fetch coin price data based on the active member type ("representative" or "user")
export const getCoinPrice = async (activeMember: "representative" | "user"): Promise<AdminProductPriceDTO> => {
    const response: AxiosResponse<AdminProductPriceDTO> = await axiosInstance.get(activeMember === "representative" ? API_ENDPOINTS.REPRESENTATIVE_COIN_PRICE : API_ENDPOINTS.USER_COIN_PRICE)
    return response.data
}