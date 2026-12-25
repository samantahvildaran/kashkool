import { Order } from "../../utils/types/common.types";
import Loading from "../ui/elements/Loading";
import { useinvoiceSettingsQuery } from "../../services/query/invoiceSettings";
import { QRCodeSVG } from "qrcode.react";
import formatJalaliDate from "../../utils/formatData";

interface PrintableInvoiceProps {
  order: Order;
}

const PrintableInvoice = ({ order }: PrintableInvoiceProps) => {
  const { isLoading, data: invoiceSettingsData } = useinvoiceSettingsQuery();

  const formatPrice = (price: string | number) => {
    return Number(price).toLocaleString().replaceAll(",", "/");
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = {
      weekday: "long",
      year: "numeric",
      month: "numeric",
      day: "numeric",
    };
    return date.toLocaleDateString("fa-IR", options);
  };

  const isSellInvoice =
    order.type.slug === "order_type_buy" ||
    order.type.slug === "order_type_sell_back";
  const getTotalPrice = () => {
    if (!order?.order_items) return 0;

    return order.order_items.reduce((total, item) => {
      const itemTotal = (item.price || 0) * (item.quantity || 0);
      return total + itemTotal;
    }, 0);
  };

  const totalPrice = getTotalPrice();

  return isLoading ? (
    <div className="fixed inset-0 size-full flex items-center justify-center">
      <Loading />
    </div>
  ) : (
    <div className="mx-auto a5-print-container pt-0 font-sans" dir="rtl">
      <div className="text-center mb-2 grid grid-cols-3 items-end">
        <div></div>
        <div className="w-full flex flex-col items-center">
          <img
            src={invoiceSettingsData?.data.factor_logo_link}
            className="w-12 h-12"
            alt="logo"
          />
          <h1 className="text-base mt-2 font-bold">{order.type.name}</h1>
        </div>
        <div className=" mt-4 text-[10px] space-y-2">
          <div className="font-bold">
            <p className="mt-1">شماره فاکتور: {order?.invoice_number}</p>
          </div>
          <div className="font-bold">
            <p>
              تاریخ فاکتور:{" "}
              {formatJalaliDate(order?.created_at, { includeDate: true })}
            </p>
          </div>
        </div>
      </div>
      <div className="mb-2 grid gap-1 !text-[10px]">
        <div className="border p-2 flex items-center justify-center divide-gray-400 divide-x bg-gray-100">
          <p className="font-bold pl-1">
            {isSellInvoice ? "فروشنده محترم" : "خریدار محترم"}:{" "}
            {order?.customer?.full_name || "-"}
          </p>
          <p className="px-1">آدرس: {order?.customer?.address || "-"}</p>
          <p className="pr-1">شماره همراه: {order?.customer?.mobile || "-"}</p>
        </div>
      </div>
      <table className="w-full border-collapse mb-2 text-[10px]">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-1">کالا</th>
            <th className="border p-1">قیمت(ریال)</th>
            <th className="border p-1">اجرت(ریال)</th>
            <th className="border p-1">تعداد / گرم</th>
            <th className="border p-1">جمع(ریال)</th>
          </tr>
        </thead>
        <tbody>
          {order?.order_items?.map((item) => (
            <tr key={item.id} className="border-b text-[10px]">
              <td className="border p-1">{item.product?.name}</td>
              <td className="border p-1 text-center">
                {formatPrice(item.price) || 0}
              </td>
              <td className="border p-1 text-center">
                {item?.making_charge
                  ? Number(item?.making_charge)
                      .toLocaleString()
                      .replaceAll(",", "/") || 0
                  : "-"}
              </td>
              <td className="border p-1 text-center">{item?.quantity}</td>
              <td className="border p-1 text-center">
                {formatPrice(Number(item.price) * item?.quantity) || 0}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex justify-end mb-2 text-xs bg-gray-100">
        <div className="w-full border p-4">
          <div className="flex justify-between mb-2">
            <span>مظنه خرید:</span>
            <span>
              {Number(order?.spot_price || "0")
                .toLocaleString()
                .replaceAll(",", "/")}{" "}
              ریال
            </span>
          </div>
          <div className="flex justify-between mb-2">
            <span>وزن سفارش:</span>
            <span>
              {order.summary.total_weight.toFixed(3)}
              گرم
            </span>
          </div>
          <div className="flex justify-between mb-2">
            <span>جمع کل:</span>
            <span>{formatPrice(totalPrice)} ریال</span>
          </div>
          <div className="flex justify-between mb-2">
            <span>تخفیف:</span>
            <span>{formatPrice(order?.discounted_price || 0)} ریال</span>
          </div>
          <div className="flex justify-between font-bold border-t pt-2 mt-2">
            <span>
              {isSellInvoice ? "مبلغ قابل دریافت" : "مبلغ قابل پرداخت"}:{" "}
            </span>
            <span>{formatPrice(order?.total_price || 0)} ریال</span>
          </div>
        </div>
      </div>
      <div className="flex items-start gap-x-6 pb-2 border-b border-b-gray-600 justify-between w-full">
        <p className="text-center text-xs mt-1.5">
          {invoiceSettingsData?.data.factor_text}
        </p>
        <div className="flex flex-col items-center mt-2 dir-ltr col-span-6">
          <QRCodeSVG
            value={invoiceSettingsData?.data.factor_app_link || ""}
            size={64}
            level="H"
            className="w-16 h-16 mb-1"
          />
          <span className="text-xs">اپلیکیشن طلای کشکول</span>
          <span className="text-xs">
            {invoiceSettingsData?.data.factor_app_link || ""}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center mt-2 text-xs gap-4">
        <p className="">
          فروشگاه: {invoiceSettingsData?.data.factor_mobile_number}
        </p>
        <p>آدرس: {invoiceSettingsData?.data.factor_address}</p>
      </div>
    </div>
  );
};

export default PrintableInvoice;
