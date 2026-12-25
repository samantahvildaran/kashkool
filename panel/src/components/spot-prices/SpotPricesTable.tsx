import formatJalaliDate from "../../utils/formatData";

// @ts-nocheck
interface SpotPriceItem {
  id: number;
  spot_price: string;
  buy_spread: string;
  sell_spread: string;
  buy_price: number;
  sell_price: number;
  date: string;
  created_at: string;
}

interface SpotPricesTableProps {
  prices: SpotPriceItem[];
  isLoading: boolean;
}

const SpotPricesTable = ({ prices, isLoading }: SpotPricesTableProps) => {
  const formatPrice = (price: number) => {
    return Number(price).toLocaleString().replaceAll(",", "/");
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!prices || prices.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        داده‌ای برای نمایش وجود ندارد
      </div>
    );
  }

  return (
    <div className="overflow-x-auto hide-scrollbar">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              تاریخ
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              مظنه تهران
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              سود فروش
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              مظنه فروش
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              سود خرید
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              مظنه خرید
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {prices.map((item) => (
            <tr key={item.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {formatJalaliDate(item.date, {includeDate: true})}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {formatPrice(Number(item.spot_price))} ریال
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-green-500">
                {formatPrice(item.sell_spread)} ریال
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {formatPrice(Number(item.sell_price))} ریال
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-red-500">
                {formatPrice(item.buy_spread)} ریال
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {formatPrice(Number(item.buy_price))} ریال
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SpotPricesTable;
