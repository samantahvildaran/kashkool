import { useQuery } from "@tanstack/react-query"
import { getCategories } from "../getCategories"
import type { CategoriesDTO } from "../dtos/categories.dto"

export const useCategoriesQuery = () => {
    return useQuery<CategoriesDTO>({
        queryKey: ['categories'],
        queryFn: getCategories
    })
}