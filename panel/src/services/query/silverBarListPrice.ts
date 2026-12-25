import { useQuery } from "@tanstack/react-query";
import axiosInstance from "../api/axiosConfig";
import { API_ENDPOINTS } from "../api/apiEndpoints";

export const useSilverBarListPriceQuery = (type: "user" | "representative") => {
  return useQuery({
    queryKey: ["silver-bar-price", type],
    queryFn: async () => {
      const endpoint =
        type === "user"
          ? API_ENDPOINTS.USER_SILVER_BAR_PRICE
          : API_ENDPOINTS.REPRESENTATIVE_SILVER_BAR_PRICE;
      const response = await axiosInstance.get(endpoint);
      return response.data;
    },
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
};
