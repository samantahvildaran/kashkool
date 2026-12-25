import React from "react";
import Modal from "./Modal";
import { DollarSign, ArrowDown, CreditCard, Building } from "lucide-react";
import formatJalaliDate from "../../utils/formatData";

interface PaymentType {
  id: number;
  name: string;
}

interface Bank {
  id: number;
  name: string;
}

interface Payment {
  amount: number;
  payment_type: PaymentType;
  bank: Bank;
  paid_at: string;
  transaction_number: string | null;
}

interface CustomerFinancialData {
  customer_name: string | null;
  customer_mobile: string;
  buy_total: number;
  sell_total: number;
  paid_total: number;
  payments: Payment[];
  balance: number;
  status: string;
}

interface FinancialModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: CustomerFinancialData | null;
  isLoading: boolean;
}

const FinancialModal: React.FC<FinancialModalProps> = ({
  isOpen,
  onClose,
  data,
  isLoading,
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fa-IR");
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="گزارش مالی مشتری"
      size="2xl"
    >
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#DBBD86]"></div>
          <span className="mr-3 text-gray-600">در حال بارگذاری...</span>
        </div>
      ) : data ? (
        <div className="space-y-6">
          {/* Customer Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600">
                  نام مشتری
                </label>
                <p className="text-base font-semibold text-gray-900 mt-1">
                  {data.customer_name || "ثبت نشده"}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">
                  شماره موبایل
                </label>
                <p className="text-base font-semibold text-gray-900 mt-1">
                  {data.customer_mobile}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">
                  وضعیت
                </label>
                <p className="text-base font-semibold text-gray-900 mt-1">
                  {data.status}
                </p>
              </div>
            </div>
          </div>

          {/* Financial Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <ArrowDown className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-red-600">مجموع خرید</p>
                  <p className="text-lg font-bold text-red-700">
                    {data.buy_total?.toLocaleString().replaceAll(",", "/")} ریال
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <DollarSign className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-blue-600">
                    مجموع پرداختی
                  </p>
                  <p className="text-lg font-bold text-blue-700">
                    {data.paid_total?.toLocaleString().replaceAll(",", "/")} ریال
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 rounded-lg">
                  <ArrowDown className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-amber-600">
                    مجموع فروش
                  </p>
                  <p className="text-lg font-bold text-amber-700">
                    {data.sell_total?.toLocaleString().replaceAll(",", "/")} ریال
                  </p>
                </div>
              </div>
            </div>

            <div
              className={`border rounded-lg p-4 ${
                data.status === "بستانکار"
                  ? "bg-green-50 text-green-600 border-green-200"
                  : data.status === "تسویه"
                  ? "bg-gray-50 text-gray-600 border-gray-200"
                  : "bg-red-50 text-red-600 border-red-200"
              } `}
            >
              <div className="text-center">
                <p className="text-sm font-medium mb-1">{data.status}</p>
                <p className={`text-xl font-bold`}>
                  {data.balance.toLocaleString().replaceAll(",", "/")}
                </p>
              </div>
            </div>
          </div>

          {/* Payments Table */}
          {data.payments && data?.payments?.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#DBBD86]" />
                تاریخچه پرداخت‌ها
              </h3>
              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <div className="overflow-x-auto max-h-64">
                  <table className="w-full">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          مبلغ
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          نوع پرداخت
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          نوع سفارش
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          بانک
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          تاریخ پرداخت
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          شماره تراکنش
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {data.payments.map((payment, index) => (
                        <tr
                          key={index}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                            {payment.amount?.toLocaleString().replaceAll(",", "/")} ریال
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                            {payment?.payment_type?.name}
                          </td>
                          <td className="px-4 pwy-3 whitespace-nowrap text-sm text-gray-600">
                            {/* @ts-ignore */}
                            {payment.order_type}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 flex items-center gap-2">
                            <Building className="w-4 h-4 text-gray-400" />
                            {payment.bank?.name}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 space-x-2">
                            <span>{formatJalaliDate(payment.paid_at, {includeDate: true})}</span>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                            {payment.transaction_number || "ندارد"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500">
          خطا در بارگذاری اطلاعات
        </div>
      )}
    </Modal>
  );
};

export default FinancialModal;
