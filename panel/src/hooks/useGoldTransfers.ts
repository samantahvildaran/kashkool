import { useState, useEffect, useCallback } from "react";
import axiosInstance from "../services/api/axiosConfig";
import { API_ENDPOINTS } from "../services/api/apiEndpoints";
import { GoldTransfer, GoldTransferFilters, GoldTransferListResponse } from "../services/dto/goldTransfer.dto";

interface UseGoldTransfersResult {
  transfers: GoldTransfer[];
  isLoading: boolean;
  error: string | null;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  perPage: number;
  fetchTransfers: () => Promise<void>;
  setFilters: (filters: Partial<GoldTransferFilters>) => void;
  setPage: (page: number) => void;
}

const useGoldTransfers = (): UseGoldTransfersResult => {
  const [transfers, setTransfers] = useState<GoldTransfer[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [perPage, setPerPage] = useState(15);
  const [filters, setFilters] = useState<Partial<GoldTransferFilters>>({
    paginate: 15,
    sort_by: "created_at",
    sort: "desc",
  });

  const fetchTransfers = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();

      // Add pagination
      params.append("page", currentPage.toString());
      params.append("paginate", (filters.paginate || 15).toString());

      // Add sorting
      if (filters.sort_by) params.append("sort_by", filters.sort_by);
      if (filters.sort) params.append("sort", filters.sort);

      // Add filters
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== "" && key !== "paginate" && key !== "sort_by" && key !== "sort") {
          params.append(key, String(value));
        }
      });

      const response = await axiosInstance.get<GoldTransferListResponse>(
        `${API_ENDPOINTS.GOLD_TRANSFERS}?${params.toString()}`
      );

      if (response.data.success) {
        setTransfers(response.data.data.data);
        setCurrentPage(response.data.data.current_page);
        setPerPage(response.data.data.per_page);
        setTotalItems(response.data.data.total);
        setTotalPages(Math.ceil(response.data.data.total / response.data.data.per_page));
      } else {
        throw new Error(response.data.message || "خطا در دریافت اطلاعات");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "خطا در دریافت اطلاعات");
      setTransfers([]);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, filters]);

  useEffect(() => {
    fetchTransfers();
  }, [fetchTransfers]);

  const handleSetFilters = useCallback((newFilters: Partial<GoldTransferFilters>) => {
    setFilters(newFilters);
    setCurrentPage(1); // Reset to first page when filters change
  }, []);

  const handleSetPage = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  return {
    transfers,
    isLoading,
    error,
    currentPage,
    totalPages,
    totalItems,
    perPage,
    fetchTransfers,
    setFilters: handleSetFilters,
    setPage: handleSetPage,
  };
};

export default useGoldTransfers;