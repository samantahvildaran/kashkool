import { useState, useEffect } from "react";
import useApi from "./useApi";
import { API_ENDPOINTS } from "../services/api/apiEndpoints";

export const useWarehouseStock = (
  productId: number | null,
  warehouesStock = false
) => {
  const { callApi } = useApi();
  const [wholesaleStock, setWholesaleStock] = useState<number | null>(null);
  const [retailStock, setRetailStock] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStock = async () => {
    if (!productId) {
      setWholesaleStock(null);
      setRetailStock(null);
      setError(null);
      return wholesaleStock;
    }

    setLoading(true);
    setError(null);

    try {
      //   @ts-ignore
      const response = await callApi(
        "get",
        `${API_ENDPOINTS.WAREHOUSE_STOCK}?paginate=9999${
          warehouesStock ? "&warehouse_stock=true" : ""
        }`,
        undefined,
        {
          paginate: 1000,
          product_id: productId,
        }
      );

      //   @ts-ignore
      if (response?.success) {
        {
          /* @ts-ignore */}
        const stockData = response?.data?.data || [];

        // پیدا کردن موجودی گاوصندوق عمده و خرده برای محصول مورد نظر
        //   @ts-ignore
        const wholesaleItem = stockData.find(
          (item: any) => item.product_id === productId
        );
        //   @ts-ignore
        const retailItem = stockData.find(
          (item: any) => item.product_id === productId
        );

        setWholesaleStock(
          wholesaleItem.quantity > 0 ? wholesaleItem.quantity : 0
        );
        setRetailStock(
          retailItem.product_quantity > 0 ? retailItem.product_quantity : 0
        );
      } else {
        setError("خطا در دریافت اطلاعات موجودی");
        setWholesaleStock(null);
        setRetailStock(null);
      }
    } catch (err) {
      setError("خطا در ارتباط با سرور");
      setWholesaleStock(null);
      setRetailStock(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStock();
  }, [productId]);

  return {
    wholesaleStock,
    retailStock,
    loading,
    error,
    refetch: fetchStock,
  };
};
