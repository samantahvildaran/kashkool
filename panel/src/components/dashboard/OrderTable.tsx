import { useEffect, useState } from "react";
import Pagination from "../shared/Pagination";
import useApi from "../../hooks/useApi";
import { Order } from "../../utils/types/common.types";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { Link } from "react-router";
import { toast } from "react-toastify";
import formatJalaliDate from "../../utils/formatData";

const OrdersTable = () => {
  const [activeTab, setActiveTab] = useState<"buy" | "sell">("buy");
  const [currentPage, setCurrentPage] = useState(1);
  const { paginatedData, callApi, isLoading } = useApi<Order>();

  const fetchOrders = async (page: number = 1, tab: string) => {
    await callApi(
      "get",
      `${API_ENDPOINTS.ORDERS_TODAY}?order_type=${
        tab ? tab : activeTab
      }&paginate=10&page=${page}`,
      undefined,
      true
    );
  };

  useEffect(() => {
    fetchOrders(currentPage, activeTab);
  }, [currentPage]);

  const handlePageChange = async (page: number) => {
    setCurrentPage(page);
  };

  const getPaymentStatusColor = (status: string | null) => {
    switch (status) {
      case "order_status_completed":
        return "bg-green-100 text-green-800";
      case "order_status_waiting":
        return "bg-yellow-100 text-yellow-800";
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const completeOrder = async (id: number) => {
    const payload = {
      order_id: id,
    };

    const response = await callApi(
      "post",
      API_ENDPOINTS.ORDERS_COMPLETE,
      payload
    );
    toast.success(response?.message);
    fetchOrders(currentPage, activeTab);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md lg:col-span-6 col-span-12">
      <div className="flex items-center gap-4">
        <h2 className="text-xl font-bold mb-2">سفارشات</h2>
        <div className="grid grid-cols-2 justify-center border-b border-gray-200 mb-6 w-full">
          <button
            onClick={() => {
              setActiveTab("sell");
              setCurrentPage(1);
              fetchOrders(1, "sell");
            }}
            className={`pb-3 px-1 ${
              activeTab === "sell"
                ? "border-b-2 border-blue-600 font-medium text-gray-900"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            فروش‌های امروز
          </button>
          <button
            onClick={() => {
              setActiveTab("buy");
              setCurrentPage(1);
              fetchOrders(1, "buy");
            }}
            className={`pb-3 px-1 ${
              activeTab === "buy"
                ? "border-b-2 border-blue-600 font-medium text-gray-900"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            خریدهای امروز
          </button>
        </div>
      </div>

      <div className="overflow-x-auto hide-scrollbar ">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50 table-th-style">
            <tr>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                شماره فاکتور
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                تاریخ
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                نام مشتری
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                شماره همراه
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                مبلغ سفارش
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                وضعیت پرداخت
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                نحوه پرداخت
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                آخرین بروزرسانی
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider operations-column">
                عملیات
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {paginatedData?.data?.map((order, index) => (
              <tr key={index} className="hover:bg-gray-50 text-gray-600">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {order.invoice_number}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatJalaliDate(order?.created_at, { includeDate: true })}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {order.customer?.full_name || "-"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {order.customer?.mobile || "-"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {Math.trunc(parseFloat(order.total_price || "0"))
                    .toLocaleString()
                    .replaceAll(",", "/")}{" "}
                  ریال
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${getPaymentStatusColor(
                      order?.status?.slug ? order?.status?.slug : ""
                    )}`}
                  >
                    {order?.status?.name}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {order?.payment_type?.name}
                </td>
                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatJalaliDate(order.updated_at, {
                    includeDate: true,
                  }) || "-"}
                </td>
                <td className="operations-column px-6 py-4 whitespace-nowrap text-blue-600 hover:text-blue-800 cursor-pointer flex items-center gap-2">
                  {order?.status?.slug == "order_status_waiting" &&
                  (order?.payment_type?.slug == "payment_type_card_to_card" ||
                    order?.payment_type?.slug ==
                      "payment_type_deposit_to_account") ? (
                    <button
                      onClick={() => {
                        if (!isLoading) {
                          completeOrder(order?.id);
                        }
                      }}
                      className=" text-white p-2 py-1.5 green-btn"
                    >
                      تکمیل سفارش
                    </button>
                  ) : (
                    ""
                  )}
                  <button className=" text-white p-2 py-1.5 gold-btn-2">
                    <Link to={`/orders/${order.id}`}>مشاهده جزئیات</Link>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex justify-center items-center">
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
    </div>
  );
};

export default OrdersTable;
