import { api } from "@/config/axios"
import { API_ENDPOINT } from "@/constants/API_ENDPOINTS"
import type { CategoriesDTO } from "./dtos/categories.dto"
import type { AxiosResponse } from "axios"

export const getCategories = async (): Promise<CategoriesDTO> => {
    const response: AxiosResponse<CategoriesDTO> = await api.get(API_ENDPOINT.CATEGORIES)
    return response.data
}