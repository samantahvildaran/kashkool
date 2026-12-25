import React from "react";
import type { Order } from "../../utils/types/common.types";
import { Link } from "react-router";

interface OrderItemProps {
  order: Order;
}

const OrderItem: React.FC<OrderItemProps> = ({ order }) => {
  const getOrderTypeText = () => {
    if (order?.type?.slug === "order_type_sell") {
      return "فاکتور خرید";
    }
    if (order?.type?.slug === "order_type_buy") {
      return "فاکتور فروش";
    }
    return order?.type?.name || "-";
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
  return (
    <div className="border border-gray-300 rounded-lg md:p-4 p-1.5 flex flex-wrap justify-between items-center text-xs md:text-base">
      <div className="flex flex-col items-center gap-1 md:gap-2">
        <span className="text-gray-600">شماره فاکتور:</span>
        <span className="font-semibold">{order.invoice_number}</span>
      </div>

      <div className="flex flex-col items-center gap-1 md:gap-2">
        <span className="text-gray-600">نوع فاکتور:</span>
        <span className="font-semibold">{getOrderTypeText()}</span>
      </div>
      <div className="flex flex-col items-center gap-1 md:gap-2">
        <span className="text-gray-600">مبلغ کل:</span>
        <span className="font-semibold">
          {parseFloat(order.total_price).toLocaleString().replaceAll(",", "/")}{" "}
          <span className="text-xxs md:text-base">ریال</span>
        </span>
      </div>
      <div className="flex flex-col items-center gap-1 md:gap-2">
        <span className="text-gray-600">تاریخ:</span>
        <span className="font-semibold text-xs md:text-base">
          {formatDate(order.created_at)}
        </span>
      </div>
      <Link
        to={`/orders/${order.id}`}
        className="bg-[#051061] text-center text-white rounded-lg py-1 px-3 md:px-8 mt-2 md:mt-0"
      >
        جزئیات
      </Link>
    </div>
  );
};

export default OrderItem;
