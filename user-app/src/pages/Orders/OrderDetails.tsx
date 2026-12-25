// @ts-nocheck
import { useNavigate, useParams } from "react-router";
import MainLayout from "../../components/MainLayout";
import type { AboutData, Order } from "../../utils/types/common.types";
import { useEffect, useState } from "react";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import axiosInstance from "../../services/api/axiosConfig";
import { ArrorLeft } from "../../components/icons";
import Loader from "../../components/Loader";

function OrderDetails() {
  const [isLoading, setIsLoading] = useState(false);
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [settings, setSettings] = useState<Partial<AboutData>>({});
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;
    const loadSettings = async () => {
      try {
        const response = await axiosInstance.get<{ data: AboutData }>(
          `${API_ENDPOINTS.ABOUT}`
        );
        if (isMounted) {
          setSettings(response.data.data);
        }
      } catch (err) {
        console.error("Error fetching settings:", err);
      }
    };

    loadSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  const fetchOrder = async () => {
    setIsLoading(true);
    try {
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.ORDERS}/show?order_id=${id}`
      );
      setOrder(response.data?.data);
    } catch (err) {
      console.error("Error fetching order:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchOrder();
    }
  }, [id]);

  const formatPrice = (price: string | number) => {
    return Number(price).toLocaleString().replaceAll(",", "/");
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return "";
    const date = new Date(dateString);

    const parts = date.toLocaleDateString("fa-IR").split("/"); // ["۱۴۰۴", "۹", "۷"]
    const year = parts[0];
    const month = parts[1].padStart(2, "0");
    const day = parts[2].padStart(2, "0");

    return `${year}/${month}/${day}`;
  };

  const getOrderTypeText = () => {
    if (order?.type?.slug === "order_type_sell") {
      return "فاکتور خرید";
    }
    if (order?.type?.slug === "order_type_buy") {
      return "فاکتور فروش";
    }
    return order?.type?.name || "-";
  };
  const calculateTotalPrice = () => {
    if (!order?.order_items) return 0;

    return order.order_items.reduce((total, item) => {
      const price = Number(item.price || 0);
      const quantity = Number(item.quantity || 0);
      return total + price * quantity;
    }, 0);
  };

  return (
    <MainLayout
      icon={
        <div
          className="rotate-180 cursor-pointer"
          onClick={() => {
            navigate(-1);
          }}
        >
          <ArrorLeft color="#1c1c1c" />
        </div>
      }
      title="جزئیات سفارش"
    >
      {isLoading ? (
        <div className="h-40 flex items-center justify-center">
          <Loader caption="درحال دریافت اطلاعات" />
        </div>
      ) : (
        <div className="p-4 pt-0 space-y-4 container mx-auto text-xs md:text-sm pb-10">
          <div className="receipt-print-container font-bold" dir="rtl">
            {/* Header Card */}
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-4 mb-4 border-2 border-amber-200 shadow-sm">
              <div className="text-center mb-3">
                <h2 className="text-xl font-extrabold text-amber-900">
                  {settings?.panel_name}
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white rounded-xl p-3 shadow-sm">
                  <span className="text-gray-500 text-xs block mb-1">
                    شماره فاکتور
                  </span>
                  <span className="font-bold text-gray-900">
                    {order?.invoice_number}
                  </span>
                </div>
                <div className="bg-white rounded-xl p-3 shadow-sm">
                  <span className="text-gray-500 text-xs block mb-1">
                    تاریخ فاکتور
                  </span>
                  <span className="font-bold text-gray-900 text-xs">
                    {formatDate(order?.created_at)}
                  </span>
                </div>
              </div>
            </div>

            {/* Order Info Card */}
            <div className="bg-white rounded-2xl p-4 mb-4 border border-gray-200 shadow-sm">
              <div className="flex items-center gap-2 mb-4 pb-2 border-b-2 border-amber-400">
                <div className="w-2 h-6 bg-amber-400 rounded-full"></div>
                <h3 className="font-bold text-gray-800">اطلاعات سفارش</h3>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gradient-to-l from-blue-50 to-transparent rounded-lg">
                  <span className="text-gray-600">وضعیت سفارش:</span>
                  <span className="font-bold text-blue-600 bg-blue-100 px-3 py-1 rounded-full text-xs">
                    {order?.status?.name}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gradient-to-l from-purple-50 to-transparent rounded-lg">
                  <span className="text-gray-600">نوع سفارش:</span>
                  <span className="font-bold text-purple-600">
                    {getOrderTypeText()}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gradient-to-l from-green-50 to-transparent rounded-lg">
                  <span className="text-gray-600">مظنه :</span>
                  <span className="font-bold text-green-600">
                    {Number(order?.spot_price || 0)
                      .toLocaleString()
                      .replaceAll(",", "/")}{" "}
                    ریال
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gradient-to-l from-orange-50 to-transparent rounded-lg">
                  <span className="text-gray-600">شماره فاکتور:</span>
                  <span className="font-bold text-gray-700">
                    {order?.invoice_number}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gradient-to-l from-pink-50 to-transparent rounded-lg">
                  <span className="text-gray-600">شناسه سفارش:</span>
                  <span className="font-bold text-gray-700">
                    {order?.invoice_serial_number}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment History */}
            {order?.payment_history && order.payment_history.length > 0 && (
              <div className="bg-white rounded-2xl p-4 mb-4 border border-gray-200 shadow-sm">
                <div className="flex items-center gap-2 mb-4 pb-2 border-b-2 border-green-400">
                  <div className="w-2 h-6 bg-green-400 rounded-full"></div>
                  <h3 className="font-bold text-gray-800">ریز پرداخت‌ها</h3>
                </div>

                <div className="space-y-3">
                  {order.payment_history.map((item, index) => (
                    <div
                      key={index}
                      className="border-b border-gray-100 pb-3 last:border-b-0 last:pb-0"
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-600 text-xs font-medium min-w-[100px]">
                          {item?.payment_type?.name}:
                        </span>
                        <div className="bg-gradient-to-r from-green-50 to-emerald-50 py-2 px-3 rounded-lg border border-green-200">
                          <span className="text-green-700 font-bold text-sm">
                            {Math.trunc(Number(item?.amount || 0))
                              .toLocaleString()
                              .replaceAll(",", "/")}{" "}
                            ریال
                          </span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-500 text-xs">
                          {new Date(item.paid_at).toLocaleDateString("fa-IR")}
                        </span>
                        <div className="bg-gray-50 py-1.5 px-3 rounded-lg border border-gray-200">
                          <span className="text-gray-700 text-xs font-medium">
                            {item?.bank?.name || "-"}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Products Table */}
            <div className="bg-white rounded-2xl p-4 mb-4 border border-gray-200 shadow-sm overflow-hidden">
              <div className="flex items-center gap-2 mb-4 pb-2 border-b-2 border-amber-400">
                <div className="w-2 h-6 bg-amber-400 rounded-full"></div>
                <h3 className="font-bold text-gray-800">محصولات</h3>
              </div>

              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full border-collapse text-xs md:text-sm">
                  <thead>
                    <tr className="bg-gradient-to-r from-amber-100 to-orange-100">
                      <th className="text-center p-3 font-bold text-gray-700 rounded-tr-lg">
                        کالا
                      </th>
                      {order?.type?.slug !== "order_type_buy" ||
                        (order?.type?.slug === "order_type_sell" && (
                          <th className="text-center p-3 font-bold text-gray-700">
                            قیمت(ریال)
                          </th>
                        ))}
                      {order?.type?.slug !== "order_type_buy" && (
                        <>
                          <th className="text-center p-3 font-bold text-gray-700">
                            اجرت(ریال)
                          </th>
                        </>
                      )}
                      <th className="text-center p-3 font-bold text-gray-700">
                        تعداد / گرم
                      </th>
                      <th className="text-center p-3 font-bold text-gray-700 rounded-tl-lg">
                        جمع
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {order?.order_items?.map((item, index) => (
                      <tr
                        key={item?.id}
                        className={`border-b border-gray-100 ${
                          index % 2 === 0 ? "bg-gray-50" : "bg-white"
                        } hover:bg-amber-50 transition-colors`}
                      >
                        <td
                          className="p-3 text-center whitespace-nowrap max-w-[120px]"
                          title={item?.product?.name}
                        >
                          {item?.product?.name}
                        </td>
                        {order?.type?.slug !== "order_type_buy" ||
                          (order?.type?.slug === "order_type_sell" && (
                            <td className="p-3 text-center whitespace-nowrap font-semibold text-gray-800">
                              {formatPrice(item?.price || 0)}
                            </td>
                          ))}
                        {order?.type?.slug !== "order_type_buy" && (
                          <>
                            <td className="p-3 text-center whitespace-nowrap">
                              {item?.making_charge
                                ? formatPrice(item?.making_charge || 0)
                                : "-"}
                            </td>
                          </>
                        )}
                        <td className="p-3 text-center font-medium">
                          {item?.product?.category?.type?.slug ===
                            "category_type_melted" ||
                          item?.product?.category?.type?.slug ===
                            "category_type_silver"
                            ? item?.product?.weight + " گرم "
                            : item?.quantity}
                        </td>
                        <td className="p-3 text-center whitespace-nowrap font-bold text-green-600">
                          {item?.quantity
                            ? formatPrice(
                                Number(item?.price || 0) * item?.quantity
                              )
                            : "-"}{" "}
                          ریال
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Summary Card */}
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-4 border-2 border-green-300 shadow-md">
              <div className="space-y-3">
                <div className="flex justify-between items-center p-2">
                  <span className="text-gray-700 font-medium">
                    جمع کل (ریال) :
                  </span>
                  <span className="font-bold text-gray-900 text-base">
                    {Number(order?.original_price)
                      .toLocaleString()
                      .replaceAll(",", "/")}{" "}
                    ریال
                  </span>
                </div>

                <div className="flex justify-between items-center p-2">
                  <span className="text-gray-700 font-medium">جمع وزن:</span>
                  <span className="font-bold text-gray-900 text-base">
                    {formatPrice(order?.summary.total_weight || 0)} گرم
                  </span>
                </div>

                <div className="flex justify-between items-center p-2 bg-red-50 rounded-lg">
                  <span className="text-red-700 font-medium">تخفیف:</span>
                  <span className="font-bold text-red-600 text-base">
                    {formatPrice(order?.discounted_price || 0)} ریال
                  </span>
                </div>

                <div className="flex justify-between items-center p-2 bg-blue-50 rounded-lg">
                  <span className="text-blue-700 font-medium">مالیات:</span>
                  <span className="font-bold text-blue-600">
                    {parseInt(order?.tax)
                      ? `${parseInt(order?.tax)} درصد`
                      : "مالیات ندارد"}
                  </span>
                </div>

                <div className="border-t-2 border-dashed border-green-400 pt-3 mt-3">
                  <div className="flex justify-between items-center bg-white rounded-xl p-3 shadow-sm">
                    <span className="text-green-700 font-bold text-base">
                      {order?.status?.slug === "order_status_completed"
                        ? "مبلغ سفارش تکمیل شده:"
                        : "مبلغ قابل پرداخت:"}
                    </span>
                    <span className="font-extrabold text-green-600 text-xl">
                      {formatPrice(order?.total_price || 0)} ریال
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}

export default OrderDetails;
