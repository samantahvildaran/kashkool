/* eslint-disable @typescript-eslint/no-explicit-any */
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { Order } from "../../utils/types/common.types";
import { NotFountIcon } from "../ui/icons";
import { Link } from "react-router";
import { toast } from "react-toastify";
import Loading from "../ui/elements/Loading";
import { useState, useEffect } from "react";
import Modal from "../ui/elements/Modal";
import { NumericFormat } from "react-number-format";
import axiosInstance from "../../services/api/axiosConfig";
import Select from "react-select";
import formatJalaliDate from "../../utils/formatData";
import clsx from "clsx";

interface OrdersTableProps {
  orders: Order[];
  onDeleteOrder: (orderId: number) => void;
  isLoading?: boolean;
  fetchOrders: (page: number) => void;
  currentPage: number;
}

interface PaymentType {
  id: number;
  name: string;
  slug: string;
}

interface Bank {
  id: number;
  name: string;
  account_number: string;
  card_number: string;
}

const OrdersTable = ({
  orders,
  isLoading,
  fetchOrders,
  currentPage,
}: OrdersTableProps) => {
  const [localLoading, setLocalLoading] = useState(false);
  const [decreaseCashbox, setDecreaseCashbox] = useState<boolean>(false);
  const [isOpenCartGif, setIsOpenCartGif] = useState<boolean>(false);
  const [showModal, setShowModal] = useState(false);
  const [canCancelPayment, setCanCancelPayment] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [paymentTypes, setPaymentTypes] = useState<PaymentType[]>([]);
  const [paymentAmounts, setPaymentAmounts] = useState<{
    [key: number]: string;
  }>({});
  const [banks, setBanks] = useState<Bank[]>([]);
  const [selectedBank, setSelectedBank] = useState<number | null>(null);
  const [orderTotal, setOrderTotal] = useState<number>(0);
  const [orderRemaining, setOrderRemaining] = useState<number>(0);

  const [loadingOrders, setLoadingOrders] = useState<Set<number>>(new Set());

  const { callApi, isLoading: isLoad } = useApi<any>();

  useEffect(() => {
    fetchPaymentTypes();
    fetchSettings();
  }, []);

  useEffect(() => {
    if (!isOpenCartGif) return;
    const watingTime = setTimeout(() => {
      setCanCancelPayment(true);
    }, 5000);
    return () => clearTimeout(watingTime);
  }, [isOpenCartGif]);

  const fetchPaymentTypes = async () => {
    const response = await axiosInstance.get(
      `${API_ENDPOINTS.TYPES}?category=payment_type`
    );
    setPaymentTypes(response.data.data);
    const initialAmounts: { [key: number]: string } = {};
    response.data.data.forEach((type: PaymentType) => {
      initialAmounts[type.id] = "";
    });
    setPaymentAmounts(initialAmounts);
  };

  const fetchSettings = async () => {
    const response = await axiosInstance.get(
      `${API_ENDPOINTS.GENERAL_SETTING}/show`
    );
    setBanks(response.data.data.banks || []);
    if (response.data.data.banks?.length > 0) {
      setSelectedBank(response.data.data.banks[0].id);
    }
  };

  const getPaymentStatusColor = (status: string | null) => {
    switch (status) {
      case "order_status_completed":
        return "bg-green-100 text-green-800";
      case "order_status_waiting":
        return "bg-yellow-100 text-yellow-800";
      case "order_status_canceled":
      case "order_status_unpaid_canceled":
        return "bg-red-100 text-red-800";
      case "order_status_pre_invoice":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };
  const SeenStatus = ({ seen }: { seen: boolean }) => {
    const fillColor = seen ? "#0000ff" : "#cccccc"; // یا هر رنگ دلخواه برای دیده نشده
    return (
      <div className="flex flex-col items-start justify-center gap-1">
        <svg
          width="30px"
          height="30px"
          viewBox="0 -0.5 25 25"
          fill={fillColor}
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M5.03033 11.4697C4.73744 11.1768 4.26256 11.1768 3.96967 11.4697C3.67678 11.7626 3.67678 12.2374 3.96967 12.5303L5.03033 11.4697ZM8.5 16L7.96967 16.5303C8.26256 16.8232 8.73744 16.8232 9.03033 16.5303L8.5 16ZM17.0303 8.53033C17.3232 8.23744 17.3232 7.76256 17.0303 7.46967C16.7374 7.17678 16.2626 7.17678 15.9697 7.46967L17.0303 8.53033ZM9.03033 11.4697C8.73744 11.1768 8.26256 11.1768 7.96967 11.4697C7.67678 11.7626 7.67678 12.2374 7.96967 12.5303L9.03033 11.4697ZM12.5 16L11.9697 16.5303C12.2626 16.8232 12.7374 16.8232 13.0303 16.5303L12.5 16ZM21.0303 8.53033C21.3232 8.23744 21.3232 7.76256 21.0303 7.46967C20.7374 7.17678 20.2626 7.17678 19.9697 7.46967L21.0303 8.53033ZM3.96967 12.5303L7.96967 16.5303L9.03033 15.4697L5.03033 11.4697L3.96967 12.5303ZM9.03033 16.5303L17.0303 8.53033L15.9697 7.46967L7.96967 15.4697L9.03033 16.5303ZM7.96967 12.5303L11.9697 16.5303L13.0303 15.4697L9.03033 11.4697L7.96967 12.5303ZM13.0303 16.5303L21.0303 8.53033L19.9697 7.46967L11.9697 15.4697L13.0303 16.5303Z" />
        </svg>
      </div>
    );
  };

  const resetModalState = () => {
    setShowModal(false);
    setIsOpenCartGif(false);
    setCanCancelPayment(false);
    setSelectedOrderId(null);
    setOrderTotal(0);
    setOrderRemaining(0);
    setSelectedBank(banks.length > 0 ? banks[0].id : null);
    const resetAmounts: { [key: number]: string } = {};
    paymentTypes.forEach((type) => {
      resetAmounts[type.id] = "";
    });
    setPaymentAmounts(resetAmounts);
    setLocalLoading(false); // اضافه شد
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loading />
      </div>
    );
  }

  const completeOrder = async (id: number) => {
    const payload = { order_id: id };
    const response = await callApi(
      "post",
      API_ENDPOINTS.ORDERS_COMPLETE,
      payload
    );
    toast.success(response?.message);
    fetchOrders(currentPage);
  };

  const payOrder = async (
    id: number,
    totalPrice: number,
    remaining: number
  ) => {
    setSelectedOrderId(id);
    setOrderTotal(totalPrice);
    setOrderRemaining(remaining);
    setShowModal(true);
  };

  const handlePaymentAmountChange = (typeId: number, value: string) => {
    setPaymentAmounts((prev) => ({
      ...prev,
      [typeId]: value,
    }));
  };

  const handleSubmitPayment = async () => {
    setLocalLoading(true);
    const payments = [];
    for (const typeId in paymentAmounts) {
      if (
        paymentAmounts[typeId] &&
        !isNaN(Number(paymentAmounts[typeId].replace(/,/g, "")))
      ) {
        const amount = Number(paymentAmounts[typeId].replace(/,/g, ""));
        payments.push({
          amount,
          payment_type_id: Number(typeId),
          bank_id: selectedBank || null,
        });
      }
    }

    if (payments.length === 0) {
      toast.error("لطفا حداقل یک روش پرداخت را پر کنید.");
      return;
    }
    const hasPosPaymentType = payments.filter(
      // @ts-ignore
      (payment) => payment.payment_type_id === 15
    );

    if (hasPosPaymentType.length > 0) setIsOpenCartGif(true);

    const payload = {
      order_id: selectedOrderId,
      payments,
      decrease: decreaseCashbox,
    };

    try {
      const response = await callApi(
        "post",
        API_ENDPOINTS.AMOUNT_PAID,
        payload
      );
      toast.success(response?.message);
      resetModalState();
      fetchOrders(currentPage);
    } finally {
      setLocalLoading(false);
    }
  };

  const handleCancelPosPayment = async (): Promise<void> => {
    const payments = [];
    for (const typeId in paymentAmounts) {
      if (
        paymentAmounts[typeId] &&
        !isNaN(Number(paymentAmounts[typeId].replace(/,/g, "")))
      ) {
        const amount = Number(paymentAmounts[typeId].replace(/,/g, ""));
        payments.push({
          amount,
          payment_type_id: Number(typeId),
          bank_id: selectedBank || null,
        });
      }
    }

    const payload = {
      order_id: selectedOrderId,
      payments,
    };
    const response = await callApi("post", API_ENDPOINTS.AMOUNT_PAID, {
      cancel: true,
      ...payload,
    });
    if (response.success) {
      setIsOpenCartGif(false);
      return;
    }
  };

  const cancelOrder = async (order_id: number) => {
    setLoadingOrders((prev) => new Set(prev).add(order_id));
    try {
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.ORDERS_CANCEL}?order_id=${order_id}`
      );
      if (response.data.success) {
        toast.success("سفارش با موفقیت لغو شد.");
        fetchOrders(currentPage);
      }
    } finally {
      setLoadingOrders((prev) => {
        const newSet = new Set(prev);
        newSet.delete(order_id);
        return newSet;
      });
    }
  };

  const handleOrderViewed = async (orderId: number) => {
    try {
      const addOrderToViewedOrder = await axiosInstance.post(
        API_ENDPOINTS.ORDER_MARK_AS_VIEWED,
        {
          order_ids: [orderId],
        }
      );
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      <div className="bg-white rounded-lg shadow-md lg:col-span-6 col-span-12 overflow-x-auto hide-scrollbar mt-4 ">
        <div className="printable-area">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  وضعیت مشاهده سفارشِ
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  شماره فاکتور
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  نوع سفارش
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
                <th className="operations-column px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider operations-column">
                  عملیات
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {orders?.length !== 0 ? (
                orders?.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      <SeenStatus seen={order.is_view} />
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      {order.invoice_number}
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      {order?.type?.name}
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatJalaliDate(order.created_at, {
                        includeDate: true,
                      })}
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      {order.customer?.full_name || "-"}
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      {order.customer?.mobile || "-"}
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      {Math.trunc(parseFloat(order.total_price || "0"))
                        .toLocaleString()
                        .replaceAll(",", "/")}{" "}
                      ریال
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${getPaymentStatusColor(
                          order?.status?.slug ? order?.status?.slug : ""
                        )}`}
                      >
                        {order?.status?.name}
                      </span>
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      {order?.payment_type?.name}
                    </td>
                    <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {formatJalaliDate(order.updated_at as string, {
                        includeDate: true,
                      }) || "-"}
                    </th>
                    <td className="px-2 py-4 whitespace-nowrap text-sm font-medium operations-column flex items-center gap-2">
                      {order?.status?.slug == "order_status_waiting" &&
                      (order?.payment_type?.slug ==
                        "payment_type_card_to_card" ||
                        order?.payment_type?.slug ==
                          "payment_type_deposit_to_account") ? (
                        <button
                          onClick={() => {
                            if (!isLoad) {
                              completeOrder(order?.id);
                            }
                          }}
                          className=" text-white p-2 py-1.5 rounded-lg green-btn"
                        >
                          تکمیل سفارش
                        </button>
                      ) : (
                        ""
                      )}
                      {order?.status?.slug !== "order_status_completed" &&
                      order.status?.slug !== "order_status_canceled" &&
                      order.status?.slug !== "order_status_unpaid_canceled" ? (
                        <button
                          onClick={() => {
                            payOrder(
                              order?.id,
                              parseFloat(order?.total_price),
                              order?.remaining_amount
                            );
                          }}
                          className=" text-white p-2 py-1.5 rounded-lg green-btn-2"
                        >
                          تسویه حساب
                        </button>
                      ) : (
                        ""
                      )}
                      <button className=" text-white p-2 py-1.5 rounded-lg gold-btn-2">
                        <Link
                          to={`/orders/${order.id}`}
                          onClick={() => handleOrderViewed(order.id)}
                        >
                          مشاهده جزئیات
                        </Link>
                      </button>
                      {order.status?.slug !== "order_status_canceled" &&
                        order.status?.slug !== "order_status_completed" &&
                        order.status?.slug !==
                          "order_status_unpaid_canceled" && (
                          <button
                            disabled={loadingOrders.has(order.id)}
                            onClick={() => cancelOrder(order.id)}
                            className="text-white p-2 py-1.5 rounded-lg gold-btn-2 !bg-red-700"
                          >
                            {loadingOrders.has(order.id)
                              ? "لغو سفارش ..."
                              : "لغو سفارش"}
                          </button>
                        )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <NotFountIcon />
                      <span className="text-lg font-medium">
                        هیچ سفارشی یافت نشد
                      </span>
                    </div>
                  </td>
                </tr>
              )}
              <Modal isOpen={showModal} onClose={resetModalState} width="600px">
                <div className="p-6">
                  <h2 className="text-xl font-bold mb-4">تسویه حساب</h2>

                  <div className="space-y-4">
                    <div className="mb-4 p-3 bg-gray-100 rounded-lg">
                      <div className="flex gap-1 ">
                        <p className="font-medium">مبلغ کل سفارش:</p>
                        <p className="">
                          {Math.trunc(orderTotal)
                            .toLocaleString()
                            .replaceAll(",", "/")}{" "}
                          ریال
                        </p>
                      </div>
                      <div className="flex gap-1 mt-2">
                        <p className="font-medium">مبلغ باقی مانده:</p>
                        <p className="">
                          {Math.trunc(orderRemaining)
                            .toLocaleString()
                            .replaceAll(",", "/")}{" "}
                          ریال
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-medium">روش های پرداخت:</h3>
                      {paymentTypes.map((type) => {
                        return type.slug !== "payment_type_gateway" ? (
                          <div
                            key={type.id}
                            className="flex items-center gap-3"
                          >
                            <label className="w-1/3">
                              {type.name === "نقدی" ? "دستگاه پوز" : type.name}:
                            </label>
                            <NumericFormat
                              value={paymentAmounts[type.id] || ""}
                              onValueChange={(values) =>
                                handlePaymentAmountChange(type.id, values.value)
                              }
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                              thousandSeparator="/"
                              placeholder="مبلغ را وارد کنید"
                            />
                            <span className="text-gray-500">ریال</span>
                          </div>
                        ) : (
                          ""
                        );
                      })}
                    </div>

                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        بانک
                      </label>
                      <Select
                        options={banks.map((bank) => ({
                          value: bank.id,
                          label: `${bank.name} - ${bank.account_number}`,
                        }))}
                        value={
                          banks.find((bank) => bank.id === selectedBank)
                            ? {
                                value: selectedBank,
                                label: `${
                                  banks.find((bank) => bank.id === selectedBank)
                                    ?.name
                                } - ${
                                  banks.find((bank) => bank.id === selectedBank)
                                    ?.account_number
                                }`,
                              }
                            : null
                        }
                        onChange={(selectedOption) =>
                          setSelectedBank(selectedOption?.value || null)
                        }
                        placeholder="انتخاب کنید"
                        className="text-right"
                        classNamePrefix="select"
                        isClearable={true}
                        noOptionsMessage={() => "گزینه‌ای وجود ندارد"}
                      />
                    </div>
                    <div className="flex items-center gap-x-2">
                      <input
                        type="checkbox"
                        name="decrease"
                        id="decrease"
                        checked={decreaseCashbox}
                        onChange={(e) => setDecreaseCashbox(e.target.checked)}
                      />
                      <label htmlFor="decrease" className="text-xs">
                        کاهش موجودی گاوصندوق
                      </label>
                    </div>
                    <div className="flex justify-between items-center space-x-2 mt-6">
                      <button
                        disabled={isLoad}
                        onClick={() => {
                          const posPaymentType = paymentTypes.find(
                            (type) => type.name === "نقدی"
                          );
                          if (posPaymentType) {
                            setPaymentAmounts((prev) => ({
                              ...prev,
                              [posPaymentType.id]: orderRemaining.toString(),
                            }));
                          }
                        }}
                        className="ml-10 px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                      >
                        درج مبلغ
                      </button>
                      <div className="flex items-center gap-x-3">
                        <button
                          onClick={handleSubmitPayment}
                          disabled={isLoad || localLoading}
                          className="px-4 py-2 border bg-blue-500 rounded-md text-sm font-medium text-white hover:bg-blue-800"
                        >
                          {isLoad || localLoading
                            ? "در حال ثبت..."
                            : "ثبت پرداخت"}
                        </button>

                        <button
                          onClick={resetModalState}
                          className="px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700 disabled:opacity-50"
                        >
                          انصراف
                        </button>
                      </div>
                    </div>
                  </div>
                  {/* cart gif */}
                  {isOpenCartGif && (
                    <div className=" flex flex-col gap-y-2 items-center justify-center inset-0">
                      <img
                        className="-mr-10 size-50"
                        src="/images/Card-swiping.gif"
                        alt="Cart"
                      />
                      <span className="font-bold text-sm max-md:text-xs">
                        کارت را بکشید
                      </span>
                      <button
                        disabled={!canCancelPayment}
                        onClick={handleCancelPosPayment}
                        className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                      >
                        لغو پرداخت
                      </button>
                    </div>
                  )}
                </div>
              </Modal>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default OrdersTable;
