import { SpotPrice } from "../../utils/types/common.types";
import Loading from "../ui/elements/Loading";

interface TodayPriceTableProps {
  data: SpotPrice[];
  title: string;
  lastItemRef?: React.Ref<HTMLTableRowElement>;
  hasMore?: boolean;
  loading?: boolean;
  error?: string | null;
}

const TodayPricesTable = ({
  data,
  title,
  lastItemRef,
  loading,
  error,
}: TodayPriceTableProps) => {
  const getIncreaseColor = (percent: number) => {
    if (percent > 20) return "text-green-600 bg-green-100";
    if (percent < 0) return "text-red-600 bg-red-100";
    return "text-amber-600 bg-amber-100";
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatPrice = (price: number) => {
    return Number(price).toLocaleString().replaceAll(",", "/");
  };

  return (
    <>
      <h2 className="text-[13px] p-[10px] rounded-[5px] font-semibold mb-6 px-4 bg-[#001862] dashboard-h2-head">
        {title}
      </h2>

      <div className="overflow-x-auto max-h-60 overflow-y-auto mini-scrollbar">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50"></thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data?.length > 0 ? (
              data.map((item, index) => (
                <tr
                  key={index}
                  ref={index === data.length - 1 ? lastItemRef : null}
                >
                  <td className="px-2 py-2 whitespace-nowrap text-sm font-medium text-gray-900 w-1/12">
                    {formatTime(item.created_at)}
                  </td>
                  <td className="px-2 py-2 whitespace-nowrap font-semibold text-[#936400] text-[14px] text-center  w-10/12">
                    {formatPrice(item.price || 0)} ریال
                  </td>
                  <td className="px-2 py-2 whitespace-nowrap text-sm  w-1/12">
                    {item.percentage ? (
                      <span
                        className={`inline-flex dir-ltr items-center px-2.5 py-0.5 rounded-md min-w-12 text-center justify-center text-xs font-medium 
                      ${getIncreaseColor(Number(item.percentage))}`}
                      >
                        {item.percentage ? item.percentage + "%" : "-"}
                      </span>
                    ) : (
                      <span
                        className={`inline-flex dir-ltr items-center px-2.5 py-0.5 rounded-md min-w-12 text-center justify-center text-xs font-medium text-amber-600 bg-amber-100`}
                      >
                        {item?.type?.slug == "bid_ask_spread_type_melted"
                          ? "آبشده"
                          : "سکه"}
                      </span>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <span className="block mb-6 text-center font-bold text-gray-300">
                دیتایی برای نمایش وجود ندارد
              </span>
            )}
          </tbody>
        </table>

        {loading && data.length > 0 && (
          <div className="p-4 text-center flex items-center justify-center">
            <Loading className="w-12 h-12" />
          </div>
        )}

        {error && data.length > 0 && (
          <div className="p-4 text-center text-red-500">{error}</div>
        )}
      </div>
    </>
  );
};

export default TodayPricesTable;
