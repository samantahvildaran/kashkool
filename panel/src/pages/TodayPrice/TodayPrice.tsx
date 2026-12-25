import { useSearchParams } from "react-router";
import Layout from "../../components/shared/Layout";
import { useEffect, useState } from "react";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { SpotPrice } from "../../utils/types/common.types";
import Pagination from "../../components/shared/Pagination";

function TodayPrice() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const { paginatedData, callApi } = useApi<SpotPrice>();
  const [initialLoad, setInitialLoad] = useState(true);

  const fetchPrice = async (page: number = 1) => {
    const url = `${API_ENDPOINTS.SPOT_PRICES}?created_at_today=true&sort=desc&sortBy=created_at&paginate=50&page=${page}`;
    await callApi("get", url, undefined, true);
    setSearchParams({ page: page.toString() });
  };

  useEffect(() => {
    if (initialLoad) {
      setCurrentPage(1);
      fetchPrice(1);
      setInitialLoad(false);
    }
  }, []);

  useEffect(() => {
    if (!initialLoad) {
      fetchPrice(currentPage);
    }
  }, [currentPage]);
  const handlePageChange = async (page: number) => {
    setCurrentPage(page);
  };

  const getIncreaseColor = (percent: number) => {
    if (percent > 20) return "text-green-600 bg-green-100";
    if (percent < 0) return "text-red-600 bg-red-100";
    return "text-amber-600 bg-amber-100";
  };
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatPrice = (price: number) => {
    return Number(price).toLocaleString().replaceAll(",", "/");
  };
  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">مظنه‌های امروز</h1>
      <div className="overflow-x-auto hide-scrollbar">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                کاربر
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                ساعت
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                نرخ
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                درصد افزایش
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {paginatedData?.data?.map((item, index) => (
              <tr key={index}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {item?.user?.full_name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {formatTime(item.created_at)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatPrice(item.price || 0)} ریال
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span
                    className={`inline-flex dir-ltr items-center px-2.5 py-0.5 rounded-md min-w-12 text-center justify-center text-xs font-medium 
                      ${getIncreaseColor(Number(item.percentage))}`}
                  >
                    {item.percentage}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {paginatedData && (
          <div className="mt-6">
            <Pagination
              currentPage={paginatedData.current_page}
              lastPage={paginatedData.last_page}
              onPageChange={handlePageChange}
            />
          </div>
        )}
      </div>
    </Layout>
  );
}

export default TodayPrice;
