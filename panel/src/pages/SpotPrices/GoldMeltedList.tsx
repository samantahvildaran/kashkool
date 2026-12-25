// @ts-nocheck

import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import Layout from "../../components/shared/Layout";
import axiosInstance from "../../services/api/axiosConfig";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Pagination from "../../components/shared/Pagination";
import SpotPricesFilters from "../../components/spot-prices/SpotPricesFilter";
import SpotPricesTable from "../../components/spot-prices/SpotPricesTable";

interface SpotPriceItem {
  id: number;
  spot_price: string;
  buy_spread: string;
  sell_spread: string;
  buy_price: number;
  sell_price: number;
  date: string;
  created_at: string;
}

interface SpotPriceData {
  label: string;
  data: {
    current_page: number;
    data: SpotPriceItem[];
    last_page: number;
  };
}

interface SpotPriceResponse {
  regular: SpotPriceData;
  representative: SpotPriceData;
}

function GoldMeltedList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [data, setData] = useState<SpotPriceResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);
  const [filters, setFilters] = useState({
    from_date: "",
    to_date: "",
  });

  const fetchPrices = async (page: number = 1) => {
    try {
      setIsLoading(true);

      let url = `${API_ENDPOINTS.SPOT_PRICE_GOLD_MELTED}?paginate=5&page=${page}`;
      if (filters.from_date) url += `&from_date=${filters.from_date}`;
      if (filters.to_date) url += `&to_date=${filters.to_date}`;

      const response = await axiosInstance.get(url);
      if (response.data?.data) {
        setData(response.data.data);
        setSearchParams({ page: page.toString() });
      }
    } catch (err) {
      console.error("Error fetching gold melted spot prices:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // بارگذاری اولیه
  useEffect(() => {
    if (initialLoad) {
      setCurrentPage(1);
      fetchPrices(1);
      setInitialLoad(false);
    }
  }, []);

  // تغییر صفحه
  useEffect(() => {
    if (!initialLoad) {
      fetchPrices(currentPage);
    }
  }, [currentPage]);

  // تغییر فیلترها
  useEffect(() => {
    if (!initialLoad) {
      setCurrentPage(1);
      fetchPrices(1);
    }
  }, [filters.from_date, filters.to_date]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleFilterChange = (name: string, value: string) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">مظنه طلای آب شده</h1>
      <p className="text-gray-500 mb-6">
        مشاهده و مدیریت مظنه‌های طلای آب شده
      </p>

      <div className="bg-white p-4 rounded-lg shadow-md mb-4">
        <SpotPricesFilters
          filters={filters}
          onFilterChange={handleFilterChange}
        />
      </div>

      <div className="space-y-6">
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold mb-4">
            {data?.regular?.label || "خرده"}
          </h2>
          <SpotPricesTable
            prices={data?.regular?.data?.data || []}
            isLoading={isLoading}
          />
          {data?.regular?.data && (
            <div className="mt-6">
              <Pagination
                currentPage={data?.regular?.data?.current_page}
                lastPage={data?.regular?.data?.last_page}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>

        <div className="bg-white p-4 rounded-lg shadow-md ">
          <h2 className="text-lg font-semibold mb-4">
            {data?.representative?.label || "عمده"}
          </h2>
          <SpotPricesTable
            prices={data?.representative?.data?.data || []}
            isLoading={isLoading}
          />
          {data?.representative?.data && (
            <div className="mt-6">
              <Pagination
                currentPage={data?.representative?.data?.current_page}
                lastPage={data?.representative?.data?.last_page}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default GoldMeltedList;
