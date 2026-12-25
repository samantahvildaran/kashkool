/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState, useRef } from "react";
import Layout from "../../components/shared/Layout";
import { Link, useParams } from "react-router";
import axiosInstance from "../../services/api/axiosConfig";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import { Order, OrderItem } from "../../utils/types/common.types";
import PrintableInvoice from "../../components/orders/PrintableInvoice";
import PrintableReceipt from "../../components/orders/PrintableReceipt";
import useApi from "../../hooks/useApi";
import { useReactToPrint } from "react-to-print";
import formatJalaliDate from "../../utils/formatData";

function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [printType, setPrintType] = useState<"A5" | "receipt" | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);

  const invoicePrintRef = useRef<HTMLDivElement>(null);
  const receiptPrintRef = useRef<HTMLDivElement>(null);

  const { callApi, isLoading } = useApi<Order>();

  const handlePrintA5 = () => {
    setIsPrinting(true);
    setPrintType("A5");
  };

  const handlePrintReceipt = () => {
    setIsPrinting(true);
    setPrintType("receipt");
  };

  const handleInvoicePrint = useReactToPrint({
    contentRef: invoicePrintRef,
    pageStyle: `@page { size: A5; margin: 5mm; }`,
    onAfterPrint: () => {
      setPrintType(null);
      setIsPrinting(false);
    },
  });

  const handleReceiptPrint = useReactToPrint({
    contentRef: receiptPrintRef,
    pageStyle: `@page { size: 72mm auto; margin: 0; } body { width: 72mm; }`,
    onAfterPrint: () => {
      setPrintType(null);
      setIsPrinting(false);
    },
  });

  useEffect(() => {
    if (printType === "A5") {
      const timer = setTimeout(() => {
        handleInvoicePrint();
      }, 50);
      return () => clearTimeout(timer);
    } else if (printType === "receipt") {
      const timer = setTimeout(() => {
        handleReceiptPrint();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [printType, handleInvoicePrint, handleReceiptPrint]);

  const fetchOrder = async () => {
    const response = await axiosInstance.get(
      `${API_ENDPOINTS.ORDERS}/show?order_id=${id}`
    );
    setOrder(response.data?.data);
  };

  useEffect(() => {
    if (id) {
      fetchOrder();
    }
  }, [id]);

  const formatPrice = (price: string | number) => {
    return Number(price).toLocaleString().replaceAll(",", "/");
  };

  const formatPersianDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("fa-IR", {
      weekday: "long",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const completeOrder = async (orderId: number) => {
    const payload = {
      order_id: orderId,
    };

    const response = await callApi(
      "post",
      API_ENDPOINTS.ORDERS_COMPLETE,
      payload
    );
    toast.success(response?.message);
    fetchOrder();
  };

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key) {
        case "F7":
          e.preventDefault();
          handlePrintA5();
          break;
        case "F8":
          e.preventDefault();
          handlePrintReceipt();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [handlePrintA5, handlePrintReceipt]);
  const isParsianCoinOrBar = (order: Order, order_items: OrderItem) => {
    return (
      order.type.slug === "order_type_sell" && !order_items.product.type && 
      (order_items.product.category.type.slug === "category_type_bar" ||
        order_items.product.category.type.slug === "category_type_coin") &&
      order.customer.is_representative
    );
  };
  return (
    <Layout>
      <div className="grid grid-cols-12 dir-ltr gap-3 text-sm">
        <div className="md:col-span-4 col-span-12 dir-rtl gap-3 flex flex-col print-hidden">
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-200">
            <h1 className="text-base font-bold text-gray-600 mb-4 order-head">
              اطلاعات مشتری
            </h1>
            <div className="">
              {order?.customer?.is_representative ? (
                <p className="text-gray-600 font-bold mb-2">نماینده فروش</p>
              ) : (
                ""
              )}

              <p className="text-gray-500 font-medium">
                {order?.customer?.full_name || "-"}
              </p>
              <p className="text-gray-500">
                شناسه مشتری: {order?.customer_id || "-"}
              </p>
            </div>

            <div className="mt-4">
              <div className="flex justify-between">
                <h3 className="font-medium mt-2 items-center">اطلاعات تماس</h3>
                <Link to={`/customers/${order?.customer?.id}/edit`}>
                  <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                    ویرایش
                  </button>
                </Link>
              </div>
              <div className="mt-2">
                <p className="text-gray-500">
                  تلفن همراه: {order?.customer?.mobile || "-"}
                </p>
              </div>
              <div className="mt-1">
                <p className="text-gray-500">
                  آدرس مشتری: {order?.customer?.address || "-"}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-200">
            <h1 className="text-base font-bold text-gray-600 mb-4 order-head">
              اطلاعات پرداخت
            </h1>
            <div>
              <div className="border-b border-[#dfdddd] py-2">
                <p className="text-gray-500 text-xs font-medium flex justify-between">
                  <div className="w-28">شماره فاکتور:</div>{" "}
                  <div className="bg-gray-100 py-1.5 px-2 rounded-md text-[#2f2f2f]">
                    {order?.invoice_number || "-"}
                  </div>
                </p>
              </div>
              <div className="border-b border-[#dfdddd] py-2">
                <p className="text-gray-500 text-xs font-medium flex justify-between">
                  <div className="w-28">شناسه سفارش:</div>{" "}
                  <div className="bg-gray-100 py-1.5 px-2 rounded-md text-[#2f2f2f]">
                    {order?.id || "-"}
                  </div>
                </p>
              </div>
              <div className="border-b border-[#dfdddd] py-2">
                <p className="text-gray-500 text-xs font-medium flex justify-between">
                  <div className="w-28">نحوه پرداخت:</div>{" "}
                  <div className="bg-gray-100 py-1.5 px-2 rounded-md text-[#2f2f2f]">
                    {order?.payment_type?.name}
                  </div>
                </p>
              </div>
              <div className="border-b border-[#dfdddd] py-2">
                <p className="text-gray-500 text-xs font-medium flex justify-between">
                  <div className="w-28">تاریخ سفارش:</div>{" "}
                  <div className="bg-gray-100 py-1.5 px-2 rounded-md text-[#2f2f2f]">
                    {formatJalaliDate(order?.created_at, { includeDate: true })}
                  </div>
                </p>
              </div>
              <div className="border-b border-[#dfdddd] py-2">
                <p className="text-gray-500 text-xs font-medium flex justify-between">
                  <div className="w-28">مبلغ نهایی:</div>{" "}
                  <div className="bg-gray-100 py-1.5 px-2 rounded-md text-[#2f2f2f]">
                    {formatPrice(order?.total_price || "-") || 0} ریال
                  </div>
                </p>
              </div>
              <div className="py-2">
                <p className="text-gray-500 text-xs font-medium flex justify-between">
                  <div className="w-28"> تاریخ پرداخت: </div>
                  <div className="bg-gray-100 py-1.5 px-2 rounded-md text-[#2f2f2f]">
                    {order?.pay_date ? formatPersianDate(order.pay_date) : "-"}
                  </div>
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-200">
            <h1 className="text-base font-bold text-gray-600 mb-4 order-head">
              لیست پرداخت
            </h1>
            <div>
              {order?.payment_history.map((item) => {
                return (
                  <div className="border-b border-[#dfdddd] py-2">
                    <p className="text-gray-500 text-xs font-medium flex justify-between">
                      <div className="w-28">{item?.payment_type?.name}:</div>
                      {/* <div className="w-28">
                        {new Date(item.paid_at).toLocaleDateString("fa-IR")}
                      </div> */}
                      <div className="bg-gray-100 py-1.5 px-2 rounded-md text-[#2f2f2f]">
                        {Math.trunc(Number(item?.amount))
                          .toLocaleString()
                          .replaceAll(",", "/") + " ریال" || "-"}
                      </div>
                    </p>
                    <p className="text-gray-500 text-xs font-medium flex justify-between mt-1">
                      <div className="w-28">
                        {new Date(item.paid_at).toLocaleDateString("fa-IR")}
                      </div>
                      <div className="bg-gray-100 py-1.5 px-2 rounded-md text-[#2f2f2f]">
                        {item?.bank?.name || "-"}
                      </div>
                    </p>
                    <p className="text-gray-500 text-xs font-medium flex justify-between mt-1">
                      <div className="w-28">شماره تراکنش</div>
                      <div className="bg-gray-100 py-1.5 px-2 rounded-md text-[#2f2f2f]">
                        {/* @ts-ignore */}
                        {item?.transaction_number || "-"}
                      </div>
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-200">
            <h1 className="text-base font-bold text-gray-600 mb-4 order-head">
              توضیحات
            </h1>
            <div className="space-y-3">
              <div>
                <p className="text-gray-500 text-xs font-medium flex justify-between">
                  {order?.descriptions || "-"}
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="md:col-span-8 col-span-12 dir-rtl gap-5 flex flex-col">
          <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-200 print-hidden">
            <h1 className="text-base font-bold text-gray-600 mb-4 order-head">
              {order?.type.name}
            </h1>

            <div className="overflow-x-auto hide-scrollbar">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">
                      محصولات
                    </th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">
                      قیمت
                    </th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">
                      اجرت
                    </th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">
                      تعداد / گرم
                    </th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">
                      جمع کل
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 text-[#422d2d] text-[15px]">
                  {order?.order_items?.map((item) => (
                    <tr key={item?.id}>
                      <td className="px-4 py-3 font-medium  flex items-center gap-2">
                        {item?.product?.pictures?.length > 0 ? (
                          <img
                            src={item?.product.pictures[0].link}
                            onError={(e) =>
                              (e.currentTarget.src =
                                "/images/default-image.png")
                            }
                            alt={item?.product.name}
                            className="w-12 h-12 object-cover rounded"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center text-gray-500">
                            -
                          </div>
                        )}
                        {item.product?.name}
                      </td>
                      <td className="px-4 py-3 font-medium  ">
                        {isParsianCoinOrBar(order, item)
                          ? 0
                          : Math.trunc(Number(item.price))
                              .toLocaleString()
                              .replaceAll(",", "/") || 0}
                        ریال
                      </td>
                      <td className="px-4 py-3 font-medium  ">
                        {item?.making_charge
                          ? Math.trunc(Number(item?.making_charge))
                              .toLocaleString()
                              .replaceAll(",", "/") + "ریال"
                          : "-"}
                      </td>
                      <td className="px-4 py-3 font-medium  ">
                        {item.product?.category?.type?.slug ===
                          "category_type_melted" ||
                        item.product?.category?.type?.slug ===
                          "category_type_silver"
                          ? item?.product?.weight + " گرم "
                          : // @ts-ignore
                            item?.quantity}
                      </td>
                      <td className="px-4 py-3 font-medium  ">
                        {Math.trunc(
                          // @ts-ignore
                          Number(item.price || "0") * item?.quantity
                        )
                          .toLocaleString()
                          .replaceAll(",", "/")}
                        ریال{" "}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex justify-between border-t border-gray-200 pt-3">
                <span className="font-medium text-gray-500">مظنه خرید:</span>
                <span className="font-medium text-[#2f2f2f]">
                  {Number(order?.spot_price || 0)
                    .toLocaleString()
                    .replaceAll(",", "/")}{" "}
                  ریال
                </span>
              </div>
              <div className="flex justify-between border-t border-gray-400 pt-3">
                <span className="font-medium text-gray-500">جمع سفارشات:</span>
                <span className="font-medium text-[#2f2f2f]">
                  {Number(order?.original_price || 0)
                    .toLocaleString()
                    .replaceAll(",", "/")}{" "}
                  ریال
                </span>
              </div>
              <div className="flex justify-between border-t border-gray-400 pt-3">
                <span className="font-medium text-gray-500">جمع وزن:</span>
                <span className="font-medium text-[#2f2f2f]">
                  {order?.summary?.total_weight.toFixed(3) || 0} گرم
                </span>
              </div>
              <div className="flex justify-between border-t border-gray-400 pt-3">
                <span className="text-gray-700"> تخفیف:</span>
                <span className="font-medium text-[#2f2f2f]">
                  {Math.trunc(Number(order?.discounted_price || 0))
                    .toLocaleString()
                    .replaceAll(",", "/")}{" "}
                  ریال
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700"> مالیات:</span>
                <span className="font-medium text-[#2f2f2f]">
                  {Math.trunc(Number(order?.tax || 0))
                    .toLocaleString()
                    .replaceAll(",", "/")}{" "}
                  ریال
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">مبلغ باقی مانده:</span>
                <span className="font-medium text-[#2f2f2f]">
                  {Math.trunc(Number(order?.remaining_amount || 0))
                    .toLocaleString()
                    .replaceAll(",", "/") || 0}{" "}
                  ریال
                </span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-3 text-gray-600">
                <span>مبلغ نهایی:</span>
                <span className="font-medium text-[#2f2f2f]">
                  {" "}
                  {formatPrice(order?.total_price || "0")} ریال
                </span>
              </div>
            </div>
          </div>
          <div className="mb-4 text-left w-full flex justify-start gap-2">
            <button
              onClick={handlePrintA5}
              className="bg-blue-600 text-white p-2 px-4 rounded-lg"
              disabled={isPrinting}
            >
              {isPrinting && printType === "A5"
                ? "در حال آماده‌سازی..."
                : "پرینت فاکتور (A5)"}
            </button>
            <button
              onClick={handlePrintReceipt}
              className="bg-[#001862] text-white p-2 px-4 rounded-lg"
              disabled={isPrinting}
            >
              {isPrinting && printType === "receipt"
                ? "در حال آماده‌سازی..."
                : "پرینت فیش (پوز)"}
            </button>
            {order?.status?.slug === "order_status_waiting" &&
            (order?.payment_type?.slug === "payment_type_card_to_card" ||
              order?.payment_type?.slug ===
                "payment_type_deposit_to_account") ? (
              <button
                onClick={() => {
                  if (!isLoading) {
                    completeOrder(order?.id);
                  }
                }}
                className="bg-[#a27a25] text-white p-2 px-4 rounded-lg gold-btn"
                disabled={isLoading}
              >
                تکمیل سفارش
              </button>
            ) : (
              ""
            )}
          </div>
        </div>
      </div>

      <div style={{ display: "none" }}>
        <div ref={invoicePrintRef}>
          {order && <PrintableInvoice order={order} />}
        </div>
      </div>

      <div style={{ display: "none" }}>
        <div ref={receiptPrintRef}>
          {order && <PrintableReceipt order={order} />}
        </div>
      </div>
    </Layout>
  );
}
export default OrderDetails;
