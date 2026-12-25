 import { useEffect, useState } from "react";
import useApi from "./useApi";
import { API_ENDPOINTS } from "../services/api/apiEndpoints";

interface UserMaximumPriceResponse {
  maximum_price: string;
}

export const useUserMaximumPrice = () => {
  const { callApi } = useApi<UserMaximumPriceResponse>();
  const [data, setData] = useState<UserMaximumPriceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);

  const fetchUserMaximumPrice = async () => {
    try {
      setLoading(true);
      const response = await callApi("get", API_ENDPOINTS.GET_USER_MAXIMUM_PRICE);
      if (response.success) {
        setData(response.data);
      }
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserMaximumPrice();
  }, []);

  return { data, loading, error, refetch: fetchUserMaximumPrice };
};
