import { useQuery } from "@tanstack/react-query"
import { getProducts } from "../getProducts"
import type { ProductsDTO } from "../dtos/products.dto"

export const useProductQuery = (category_id: number | undefined) => {
    return useQuery<ProductsDTO>({
        queryKey: ['products', category_id],
        queryFn: () => getProducts(category_id as number),
        enabled: !!category_id,
        refetchInterval: 10 * 1000,
    })
}