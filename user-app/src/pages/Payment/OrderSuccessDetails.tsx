import React from "react";
import {
  CheckCircle,
  Package,
  Receipt,
  CreditCard,
  Coins,
  Scale,
  Tag,
  TrendingDown,
  Gift,
} from "lucide-react";
import { Link } from "react-router";
import BottomNavigation from "../../components/BottomNavigation";
import { HiArrowRight } from "react-icons/hi2";

interface OrderItem {
  id: number;
  product: {
    id: number;
    name: string;
    weight: number;
    pictures: Array<{
      id: number;
      link: string;
      descriptions: string;
    }>;
  };
  quantity: number;
  price: string;
  making_charge?: string;
}

interface Discount {
  id: number;
  code: string;
  type: string;
  value: string;
  discount_amount: string;
}

interface OrderData {
  order: {
    id: number;
    invoice_number: number;
    invoice_serial_number: number;
    total_price: number;
    discounted_price: number;
    created_at: string;
    discount?: Discount;
    discount_id?: number;
    summary: {
      total_weight: number;
      total_quantity: number;
      total_sale_price: number;
    };
    order_items: OrderItem[];
    type: {
      id: number;
      name: string;
      slug: string;
    };
    customer: {
      full_name: string;
      mobile: string;
    };
    payment_type: {
      name: string;
    };
    status: {
      name: string;
    };
  };
}

interface OrderSuccessDetailsProps {
  orderData: OrderData;
}

const OrderSuccessDetails: React.FC<OrderSuccessDetailsProps> = ({
  orderData,
}) => {
  const { order } = orderData;
  const isBuy = order?.type.slug === "order_type_sell";
  const isMelted = order?.order_items.some(
    (item) => item.product.name === "ابشده"
  );

  const hasDiscount =
    order.discounted_price > 0 || (order.discount && order.discount_id);
  const globalDiscountAmount = order.discounted_price || 0;
  const codeDiscountAmount = order.discount?.discount_amount
    ? parseFloat(order.discount.discount_amount)
    : 0;

  const getOrderTypeTitle = () => {
    if (isMelted) {
      return isBuy ? "خرید طلای آبشده" : "فروش طلای آبشده";
    }
    return isBuy ? "خرید محصولات" : "فروش محصولات";
  };

  const getOrderTypeDescription = () => {
    if (isBuy) {
      return " پس از تایید مدیریت سایت به دارایی شما اضافه خواهد شد و از طریق پیامک اطلاع رسانی خواهد شد.";
    }
    if (!isBuy) {
      return " پس از تایید مدیریت سایت از دارایی شما کسر خواهد شد و از طریق پیامک اطلاع رسانی خواهد شد.";
    }
    return "تحویل حضوری انجام خواهد شد.";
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
  return (
    <div className="pb-20 min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            {getOrderTypeTitle()} با موفقیت ثبت شد.
          </h1>
          <p className="text-gray-600 text-sm md:text-base">
            {getOrderTypeDescription()}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-green-100">
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <Receipt className="w-5 h-5 text-green-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">
                  اطلاعات سفارش
                </h2>
              </div>
              <span className="text-sm font-bold text-gray-500  ">
                {order?.status.name}
              </span>
            </div>

            <div className="flex justify-between items-center py-3 border-b border-gray-100">
              <div className="flex items-center gap-2 text-gray-600">
                <Receipt className="w-4 h-4" />
                <span>نوع سفارش</span>
              </div>
              <span className="font-semibold text-gray-900">
                {getOrderTypeText()}
              </span>
            </div>

            <div className="space-y-4 mt-6">
              <div className="flex justify-between items-center py-3 border-b border-gray-100">
                <div className="flex items-center gap-2 text-gray-600">
                  <Receipt className="w-4 h-4" />
                  <span>شماره فاکتور</span>
                </div>
                <span className="font-semibold text-gray-900">
                  {order?.invoice_number}
                </span>
              </div>

              <div className="flex justify-between items-center py-3 border-b border-gray-100">
                <div className="flex items-center gap-2 text-gray-600">
                  <Receipt className="w-4 h-4" />
                  <span>شناسه سفارش</span>
                </div>
                <span className="font-semibold text-gray-900">
                  {order?.invoice_serial_number}
                </span>
              </div>

              <div className="flex justify-between items-center py-3 border-b border-gray-100">
                <div className="flex items-center gap-2 text-gray-600">
                  <Scale className="w-4 h-4" />
                  <span>وزن کل</span>
                </div>
                <span className="font-semibold text-gray-900">
                  {order?.summary.total_weight}
                  گرم
                </span>
              </div>

              <div className="flex justify-between items-center py-3 border-b border-gray-100">
                <div className="flex items-center gap-2 text-gray-600">
                  <Package className="w-4 h-4" />
                  <span>تعداد کالا</span>
                </div>
                <span className="font-semibold text-gray-900">
                  {order?.order_items.length}
                </span>
              </div>

              <div className="flex justify-between items-center py-3 border-b border-gray-100">
                <div className="flex items-center gap-2 text-gray-600">
                  <CreditCard className="w-4 h-4" />
                  <span>نوع پرداخت</span>
                </div>
                <span className="font-semibold text-gray-900">
                  {order?.payment_type.name}
                </span>
              </div>

              {hasDiscount && (
                <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-xl p-4 border-2 border-red-200 mt-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Gift className="w-5 h-5 text-red-600" />
                    <h3 className="font-bold text-red-700">تخفیف</h3>
                  </div>

                  {globalDiscountAmount > 0 && (
                    <div className="flex justify-between items-center mb-2 pb-2 border-b border-red-200">
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-red-600" />
                        <span className="text-sm text-red-700 font-medium">
                          مقدار تخفیف:
                        </span>
                      </div>
                      <span className="font-bold text-red-600 flex items-center gap-1">
                        <TrendingDown className="w-4 h-4" />
                        {globalDiscountAmount
                          .toLocaleString()
                          .replaceAll(",", "/")}{" "}
                        ریال
                      </span>
                    </div>
                  )}

                  {codeDiscountAmount > 0 && order.discount && (
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-red-600" />
                        <span className="text-sm text-red-700 font-medium">
                          کد تخفیف ({order.discount.code}):
                        </span>
                      </div>
                      <span className="font-bold text-red-600 flex items-center gap-1">
                        <TrendingDown className="w-4 h-4" />
                        {codeDiscountAmount
                          .toLocaleString()
                          .replaceAll(",", "/")}{" "}
                        ریال
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 mt-6">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-700">
                    مبلغ کل:
                  </span>
                  <span className="text-2xl font-bold text-green-600">
                    {order?.total_price.toLocaleString().replaceAll(",", "/")}{" "}
                    ریال
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border border-green-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                <Coins className="w-5 h-5 text-amber-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">
                جزئیات محصولات
              </h2>
            </div>

            <div className="space-y-4 max-h-96 overflow-y-auto">
              {order?.order_items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors duration-200"
                >
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 mb-1">
                      {item.product.name}
                    </h3>
                    <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                      <span>وزن: {item.product.weight} گرم</span>
                      <span>تعداد: {item.quantity}</span>
                      {order?.type?.slug !== "order_type_buy" &&
                        item.making_charge && (
                          <span>
                            اجرت:{" "}
                            {Number(item.making_charge)
                              .toLocaleString()
                              .replaceAll(",", "/")}{" "}
                            ریال
                          </span>
                        )}
                    </div>
                    <div className="mt-2">
                      <span className="font-bold text-green-600">
                        {Number(item.price)
                          .toLocaleString()
                          .replaceAll(",", "/")}{" "}
                        ریال
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center">
              <Coins className="w-8 h-8 text-amber-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-amber-900 mb-2">
                ارزش ریالی {getOrderTypeTitle()}
              </h3>
              <p className="text-amber-800 mb-3">
                ارزش ریالی:{" "}
                {order?.summary.total_sale_price
                  .toLocaleString()
                  .replaceAll(",", "/")}{" "}
                ریال
              </p>
              <div className="bg-amber-100 rounded-lg p-3">
                <p className="text-sm font-semibold text-amber-900">
                  {getOrderTypeDescription()}
                </p>
              </div>
            </div>
          </div>
        </div>

        <Link
          to="/"
          className="size-12 rounded-full absolute top-4 right-4 max-md:size-8 bg-gray-200 text-black flex items-center justify-center"
        >
          <HiArrowRight />
        </Link>
      </div>
      <BottomNavigation />
    </div>
  );
};

export default OrderSuccessDetails;
