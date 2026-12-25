import { useCallback, useEffect, useState } from "react";
import { Alert } from "../../utils/types/common.types";
import axiosInstance from "../../services/api/axiosConfig";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Modal from "./elements/Modal";
import { useLocation } from "react-router";

function StockAlert() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const location = useLocation();

  const shouldFetchAlerts = useCallback(() => {
    return !location.pathname.includes("/login")
  }, [location.pathname]);
  const fetchAlerts = useCallback(async () => {
    if (!shouldFetchAlerts()) return;
    const response = await axiosInstance.get<{
      data: Alert[];
    }>(`${API_ENDPOINTS.STOCK_ALERT}`);
    setAlerts(response?.data?.data);
  }, [shouldFetchAlerts]);

  const markAllAsRead = async () => {
    const productIds = alerts.map((alert) => alert.id);
    await axiosInstance.post(API_ENDPOINTS.STOCK_ALERT_READ, {
      product_ids: productIds,
    });
    setAlerts([]);
  };

  useEffect(() => {
    if (!shouldFetchAlerts()) return;

    fetchAlerts();

    const interval = setInterval(fetchAlerts, 360 * 1000);
    return () => clearInterval(interval);
  }, [location.pathname, fetchAlerts, shouldFetchAlerts]);

  if (alerts.length === 0 || !shouldFetchAlerts()) return null;

  return (
    <>
      <div className=" top-0 left-0 right-0 bg-[#00a1a7ea] z-40 px-8">
        <div className="container mx-auto px-4 md:py-3 py-2 flex items-center justify-between md:flex-row flex-col gap-1">
          <div className="flex items-center gap-2">
            <svg
              className="w-5 h-5 text-white mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <span className="text-white text-sm">
              موجودی {alerts.length} محصول در حال اتمام است
            </span>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-3 py-1 text-sm bg-[#001862] text-white rounded focus:outline-none"
            >
              نمایش موجودی
            </button>
            <button
              onClick={markAllAsRead}
              className="px-3 py-1 text-sm bg-red-700 text-white rounded focus:outline-none"
            >
              بستن
            </button>
          </div>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        width="600px"
      >
        <div className="p-6">
          <h2 className="text-xl font-bold text-red-600 mb-4">
            هشدار موجودی محصولات
          </h2>

          <p className="mb-4 text-gray-700">محصولات زیر در حال اتمام هستند:</p>

          <div className="max-h-96 overflow-y-auto mb-4">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    محصول
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    موجودی
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {alerts.map((alert) => (
                  <tr key={alert.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {alert.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600">
                      {alert.stock}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end mt-4 space-x-2">
            <button
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
            >
              بستن
            </button>
            <button
              onClick={() => {
                markAllAsRead();
                setIsModalOpen(false);
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              خواندن همه
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}

export default StockAlert;
