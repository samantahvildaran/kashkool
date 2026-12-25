// @ts-nocheck

import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import Layout from "../../components/shared/Layout";
import axiosInstance from "../../services/api/axiosConfig";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Pagination from "../../components/shared/Pagination";
import SpotPricesFilters from "../../components/spot-prices/SpotPricesFilter";
import SpotPricesTable from "../../components/spot-prices/SpotPricesTable";
import moment from "jalali-moment";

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

function CoinBarList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [data, setData] = useState<SpotPriceResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState({
    from_date: "",
    to_date: "",
  });
  const [dateError, setDateError] = useState("");

  // تابع دریافت داده‌ها از API
  const fetchPrices = async (page: number = 1) => {
    if (dateError) return; // اگر خطای تاریخ داریم، API صدا زده نشود

    try {
      setIsLoading(true);

      const queryParams: string[] = [`page=${page}`];

      if (filters.from_date) queryParams.push(`from_date=${filters.from_date}`);
      if (filters.to_date) queryParams.push(`to_date=${filters.to_date}`);

      const url = `${
        API_ENDPOINTS.SPOT_PRICE_COIN_BAR
      }?paginate=5&${queryParams.join("&")}`;

      const response = await axiosInstance.get(url);

      if (response.data?.data) {
        setData(response.data.data);
        setSearchParams({ page: page.toString() });
      }
    } catch (err) {
      console.error("Error fetching coin/bar spot prices:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // اعتبارسنجی تاریخ: to_date >= from_date
  const handleFilterChange = (name: string, value: string) => {
    setFilters((prev) => {
      const newFilters = { ...prev, [name]: value };

      if (newFilters.from_date && newFilters.to_date) {
        const from = moment(newFilters.from_date, "YYYY-MM-DD");
        const to = moment(newFilters.to_date, "YYYY-MM-DD");
        if (to.isBefore(from)) {
          setDateError("تاریخ «تا» نمی‌تواند قبل از تاریخ «از» باشد.");
          return prev; // تغییر اعمال نشود
        }
      }

      setDateError("");
      return newFilters;
    });
  };

  // بارگذاری اولیه
  useEffect(() => {
    setCurrentPage(1);
    fetchPrices(1);
  }, []);

  // تغییر صفحه
  useEffect(() => {
    fetchPrices(currentPage);
  }, [currentPage]);

  // تغییر فیلتر
  useEffect(() => {
    setCurrentPage(1);
    fetchPrices(1);
  }, [filters.from_date, filters.to_date]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">مظنه سکه و شمش</h1>
      <p className="text-gray-500 mb-6">مشاهده و مدیریت مظنه‌های سکه و شمش</p>

      <div className="bg-white p-4 rounded-lg shadow-md mb-4">
        <SpotPricesFilters
          filters={filters}
          onFilterChange={handleFilterChange}
        />
        {dateError && <p className="text-red-500 mt-2">{dateError}</p>}
      </div>

      <div className="space-y-6">
        {/* جدول خرده */}
        <div className="bg-white p-4 rounded-lg shadow-md overflow-scroll">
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

        {/* جدول عمده */}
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

export default CoinBarList;
