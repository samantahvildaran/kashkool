import { useQuery } from "@tanstack/react-query"
import { getCoinPrice } from "../admin-product-price/getCoinPrice"
import { AdminProductPriceDTO } from "../dto/admin-product-price.dto"

export const useCoinListPriceQuery = (activeMember: "representative" | "user") => {
    return useQuery<AdminProductPriceDTO>({
        queryKey: ['coin-price', activeMember],
        queryFn: () => getCoinPrice(activeMember)
    })
}