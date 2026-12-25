import { useEffect, useState } from "react";
import Pagination from "../shared/Pagination";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { User } from "../../utils/types/common.types";
import axiosInstance from "../../services/api/axiosConfig";
import formatJalaliDate from "../../utils/formatData";

const SellersList = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [sellersData, setSellersData] = useState<{
    data: User[];
    current_page: number;
    last_page: number;
  }>();
  const fetchUsers = async (page: number = 1) => {
    const response = await axiosInstance.get<{
      data: {
        data: User[];
        current_page: number;
        last_page: number;
      };
    }>(`${API_ENDPOINTS.USERS}?role=seller&paginate=10&page=${page}`);
    setSellersData(response.data.data);
  };
  useEffect(() => {
    fetchUsers(currentPage);
  }, [currentPage]);
  const handlePageChange = async (page: number) => {
    setCurrentPage(page);
  };
  return (
    <div className="bg-white lg:col-span-6 col-span-12 rounded-lg shadow-md">
      <h1 className="text-lg font-bold mb-6 text-gray-800 dashboard-head">
        لیست فروشندگان
      </h1>
      <div className="overflow-x-auto hide-scrollbar p-6 pb-0">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                نام فروشنده{" "}
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                نام کاربری
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                شماره تماس
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                آخرین بروزرسانی
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sellersData?.data?.map((seller, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {seller.full_name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {seller.username}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {seller.mobile}
                </td>
                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                  {/* @ts-ignore */}
                  {formatJalaliDate(seller.updated_at, {
                    includeDate: true,
                  }) || "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex justify-center pb-6">
        {sellersData?.current_page && sellersData?.last_page && (
          <Pagination
            currentPage={sellersData?.current_page}
            lastPage={sellersData?.last_page}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    </div>
  );
};

export default SellersList;
