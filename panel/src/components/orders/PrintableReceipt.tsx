import { Order } from "../../utils/types/common.types";
import { QRCodeSVG } from "qrcode.react";
import Loading from "../ui/elements/Loading";
import { useinvoiceSettingsQuery } from "../../services/query/invoiceSettings";

interface PrintableReceiptProps {
  order: Order;
}

const PrintableReceipt = ({ order }: PrintableReceiptProps) => {
  const { isLoading, data: invoiceSettingsData } = useinvoiceSettingsQuery();

  const formatPrice = (price: string | number) => {
    return Number(price).toLocaleString().replaceAll(",", "/");
  };

  const formatDateOnly = (dateString: string) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "-";
    const options: Intl.DateTimeFormatOptions = {
      year: "numeric",
      month: "numeric",
      day: "numeric",
    };
    return date.toLocaleDateString("fa-IR", options);
  };

  const formatTimeOnly = (dateString: string) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "-";
    const options: Intl.DateTimeFormatOptions = {
      hour: "2-digit",
      minute: "2-digit",
      weekday: "long",
    };
    return date.toLocaleTimeString("fa-IR", options);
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
    <div className="fixed inset-0 flex items-center justify-center bg-white">
      <Loading />
    </div>
  ) : (
    <div
      className="receipt-print-container text-[9px] px-5 pb-5"
      style={{ width: "78mm", margin: "0 auto", paddingTop: 0 }}
      dir="rtl"
    >
      <div className="grid grid-cols-12 items-end w-full">
        <div className="text-center mb-1 col-span-5 flex flex-col items-center">
          {invoiceSettingsData?.data.factor_logo_link && (
            <img
              src={invoiceSettingsData.data.factor_logo_link}
              className="w-10 h-10 mx-auto"
              alt="logo"
            />
          )}
          <span className="text-[9px] block mt-1">
            {invoiceSettingsData?.data.factor_name}
          </span>
        </div>
        <div className="col-span-6 flex flex-col items-center">
          <p className="mb-1 flex items-center text-[9px]">
            <span>شماره فاکتور: {order?.invoice_number || "-"}</span>
          </p>
          <p className="my-1 flex items-center text-[9px]">
            <span>تاریخ فاکتور: {formatDateOnly(order?.created_at)}</span>
          </p>
          <p className="my-1 flex items-center text-[9px]">
            <span>نوع فاکتور: {order.type.name || "-"}</span>
          </p>
        </div>
      </div>

      <div className="py-1 border-y border-t-black/30 flex text-[8px] justify-center items-stretch">
        <p className="my-1 px-1.5 border-l border-black/10 whitespace-nowrap">
          {isSellInvoice ? "فروشنده محترم" : "خریدار محترم"}:{" "}
          {order?.customer?.full_name || "-"}
        </p>
        <p className="my-1 px-1 whitespace-nowrap">
          شماره همراه: {order?.customer?.mobile || "-"}
        </p>
      </div>

      <table className="w-full mb-1 border-collapse border border-black/20">
        <thead>
          <tr>
            <th className="text-right py-0.5 px-1 text-[9px] font-medium border border-black/20">
              کالا
            </th>
            <th className="text-center py-0.5 px-1 text-[9px] font-medium border border-black/20">
              قیمت
            </th>
            <th className="text-center py-0.5 px-1 text-[9px] font-medium border border-black/20">
              اجرت
            </th>
            <th className="text-center py-0.5 px-1 text-[9px] font-medium border border-black/20">
              تعداد / گرم
            </th>
            <th className="text-left py-0.5 px-1 text-[9px] font-medium border border-black/20">
              جمع
            </th>
          </tr>
        </thead>
        <tbody>
          {order?.order_items?.length ? (
            order.order_items.map((item) => (
              <tr key={item.id} className="border-b border-black/20">
                <td className="py-1.5 pr-1 border border-black/20">
                  {item.product?.name || "-"}
                </td>
                <td className="text-center py-1.5 px-1 border border-black/20">
                  {formatPrice(item.price)}
                </td>
                <td className="text-center py-1.5 px-1 border border-black/20">
                  {item?.making_charge
                    ? Number(item.making_charge)
                        .toLocaleString()
                        .replaceAll(",", "/")
                    : "-"}
                </td>
                <td className="text-center py-1.5 px-1 border border-black/20">
                  {item?.quantity || "-"}
                </td>
                <td className="text-left py-1.5 pl-1 border border-black/20">
                  {formatPrice(Number(item.price) * (item?.quantity || 0))}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={5}
                className="text-center py-2 text-[9px] text-gray-500"
              >
                کالایی موجود نیست
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="py-1 text-[9px]">
        <div className="flex justify-between mb-1">
          <span>مظنه خرید:</span>
          <span>
            {Number(order?.spot_price || "0")
              .toLocaleString()
              .replaceAll(",", "/")}{" "}
            ریال
          </span>
        </div>
        <div className="flex justify-between mb-1">
          <span>وزن سفارش:</span>
          <span>
            {order.summary.total_weight.toFixed(3)}
            گرم
          </span>
        </div>
        <div className="flex justify-between mb-1">
          <span>جمع کل:</span>
          <span>{formatPrice(totalPrice)} ریال</span>
        </div>
        <div className="flex justify-between mb-1">
          <span>تخفیف:</span>
          <span>{formatPrice(order?.discounted_price || 0)} ریال</span>
        </div>
        <div className="flex justify-between border-t border-dashed border-black/10 pt-1 mt-1 font-bold">
          <span>
            {isSellInvoice ? "مبلغ قابل دریافت" : "مبلغ قابل پرداخت"}:
          </span>
          <span>{formatPrice(order?.total_price || 0)} ریال</span>
        </div>
      </div>

      <div className="flex justify-center mt-6">
        <div className="flex flex-col items-center dir-ltr">
          <span className="mb-1 text-[9px]">
            {formatTimeOnly(order?.created_at)}
          </span>
          <QRCodeSVG
            value={invoiceSettingsData?.data.factor_app_link || ""}
            size={64}
            level="H"
            className="w-16 h-16 mb-1"
          />
          <span className="text-[9px]">اپلیکیشن طلای کشکول</span>
          <span className="text-[9px]">
            {invoiceSettingsData?.data.factor_app_link || ""}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-y-1 items-center justify-center mt-4 text-[9px] w-full">
        <p className="px-0.5">
          {invoiceSettingsData?.data.factor_address || "-"}
        </p>
        <p className="px-0.5">
          شماره تماس: {invoiceSettingsData?.data.factor_mobile_number || "-"}
        </p>
      </div>

      <p className="mt-3 text-center text-[9px]">
        {invoiceSettingsData?.data.factor_text || ""}
      </p>
    </div>
  );
};

export default PrintableReceipt;
