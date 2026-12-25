import { useEffect, useState } from 'react';
import axiosInstance from '../services/api/axiosConfig';
import { API_ENDPOINTS } from '../services/api/apiEndpoints';

interface OrderCounts {
  today: number;
  customer: number;
  representative: number;
  week: number;
  melted: number;
  meltedBalanced: number;
  emamiCoin: number;
}

export const useOrderCounts = () => {
  const [counts, setCounts] = useState<OrderCounts>({
    today: 0,
    customer: 0,
    representative: 0,
    week: 0,
    melted: 0,
    meltedBalanced: 0,
    emamiCoin: 0,
  });
  const [isLoading, setIsLoading] = useState(false);

  const fetchOrderCounts = async () => {
    try {
      setIsLoading(true);

      const [
        todayRes,
        customerRes,
        representativeRes,
        weekRes,
        meltedRes,
        meltedBalancedRes,
        emamiCoinRes,
      ] = await Promise.all([
        axiosInstance.get(`${API_ENDPOINTS.ORDERS_TODAY}?paginate=1`),
        axiosInstance.get(`${API_ENDPOINTS.ORDERS_CUSTOMER}?paginate=1`),
        axiosInstance.get(`${API_ENDPOINTS.ORDERS_REPRESENTATIVE}?paginate=1&created_at_today=true`),
        axiosInstance.get(`${API_ENDPOINTS.ORDERS_WEEK}?paginate=1`),
        axiosInstance.get(`${API_ENDPOINTS.ORDERS}/melted?paginate=1`),
        axiosInstance.get(`${API_ENDPOINTS.ORDERS}/melted-balanced?paginate=1`),
        axiosInstance.get(`${API_ENDPOINTS.EMAMI_COIN_ORDERS}?paginate=1`),
      ]);

      setCounts({
        today: todayRes.data?.data?.total || 0,
        customer: customerRes.data?.data?.total || 0,
        representative: representativeRes.data?.data?.total || 0,
        week: weekRes.data?.data?.total || 0,
        melted: meltedRes.data?.data?.total || 0,
        meltedBalanced: meltedBalancedRes.data?.data?.total || 0,
        emamiCoin: emamiCoinRes.data?.data?.total || 0,
      });
    } catch (error) {
      console.error('Error fetching order counts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderCounts();

    const interval = setInterval(() => {
      fetchOrderCounts();
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  return { counts, isLoading, refetch: fetchOrderCounts };
};
