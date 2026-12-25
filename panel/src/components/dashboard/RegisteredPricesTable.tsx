import { useMemo } from "react";

interface PriceRecord {
  id: number;
  price: string;
  timestamp?: string;
  created_at?: string;
}

interface RegisteredPricesTableProps {
  prices?: PriceRecord[];
}

function RegisteredPricesTable({ prices = [] }: RegisteredPricesTableProps) {
  const formatPrice = (price: string | number) => {
    const numericPrice = parseFloat(price.toString());
    if (isNaN(numericPrice)) return "---";
    return numericPrice.toLocaleString().replaceAll(",", "/");
  };

  const formatDateTime = (dateString?: string) => {
    if (!dateString) return "---";
    try {
      const date = new Date(dateString);
      return new Intl.DateTimeFormat("fa-IR", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).format(date);
    } catch {
      return "---";
    }
  };

  const sortedPrices = useMemo(() => {
    if (!Array.isArray(prices)) return [];
    return [...prices].sort((a, b) => {
      const dateA = new Date(a.created_at || a.timestamp || 0).getTime();
      const dateB = new Date(b.created_at || b.timestamp || 0).getTime();
      return dateB - dateA;
    });
  }, [prices]);

  if (!sortedPrices || sortedPrices.length === 0) {
    return (
      <div className="w-full bg-white rounded-lg shadow-md overflow-hidden">
        <h6 className="font-medium mb-4 text-center p-3 dashboard-h6-head text-sm md:text-base">
          مظنه‌های ثبت شده
        </h6>
        <div className="px-6 py-8 text-center">
          <p className="text-gray-500 text-sm md:text-base">
            هنوز مظنه‌ای ثبت نشده است
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-lg shadow-md overflow-hidden">
      <h6 className="font-medium mb-4 text-center p-3 dashboard-h6-head text-sm md:text-base">
        مظنه‌های ثبت شده
      </h6>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="px-4 py-3 text-right text-xs md:text-sm font-semibold text-gray-700">
                ردیف
              </th>
              <th className="px-4 py-3 text-right text-xs md:text-sm font-semibold text-gray-700">
                قیمت
              </th>
              <th className="px-4 py-3 text-right text-xs md:text-sm font-semibold text-gray-700">
                تاریخ و ساعت
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedPrices.map((priceRecord, index) => (
              <tr
                key={priceRecord.id}
                className="border-b border-gray-200 hover:bg-gray-50 transition-colors duration-150"
              >
                <td className="px-4 py-3 text-xs md:text-sm text-gray-700">
                  {index + 1}
                </td>
                <td className="px-4 py-3 text-xs md:text-sm font-medium text-amber-700">
                  {formatPrice(priceRecord.price)} ریال
                </td>
                <td className="px-4 py-3 text-xs md:text-sm text-gray-600">
                  {formatDateTime(
                    priceRecord.created_at || priceRecord.timestamp
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
        <p className="text-xs md:text-sm text-gray-600">
          <span className="font-semibold">جمع کل:</span>
          <span className="mr-2">
            {sortedPrices.length} مظنه ثبت شده
          </span>
        </p>
      </div>
    </div>
  );
}

export default RegisteredPricesTable;
