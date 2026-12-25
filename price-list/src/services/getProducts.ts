import { api } from "@/config/axios"
import { API_ENDPOINT } from "@/constants/API_ENDPOINTS"
import type { ProductsDTO } from "./dtos/products.dto"
import type { AxiosResponse } from "axios"

export const getProducts = async (category_id: number): Promise<ProductsDTO> => {
    const response: AxiosResponse<ProductsDTO> = await api.get(`${API_ENDPOINT.PRODUCT_PRICE}?category_id=${category_id}`)
    return response.data
}