import { GoldTransfer } from "../../services/dto/goldTransfer.dto";
import formatJalaliDate from "../../utils/formatData";
import Loading from "../ui/elements/Loading";
import { useNavigate } from "react-router";

interface GoldTransferTableProps {
  transfers: GoldTransfer[];
  isLoading: boolean;
  onDeleteTransfer?: (transferId: number) => Promise<void>;
}

const GoldTransferTable = ({
  transfers,
  isLoading,
}: GoldTransferTableProps) => {
  const navigate = useNavigate();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("fa-IR");
  };

  const formatNumber = (number: number) => {
    return number.toLocaleString().replaceAll(",", "/");
  };

  const handleViewDetails = (transferId: number) => {
    navigate(`/gold-transfers/${transferId}`);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loading />
      </div>
    );
  }

  if (!transfers || transfers.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg
              className="mx-auto h-12 w-12"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            انتقالی یافت نشد
          </h3>
          <p className="text-gray-500">
            هیچ انتقال طلایی با فیلترهای انتخاب شده یافت نشد.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto hide-scrollbar mt-4">
        <div className="printable-area">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  کد انتقال
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  مشتری
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  تامین کننده
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  وزن طلا (گرم)
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  تاریخ انتقال
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  تاریخ ثبت
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  آخرین بروزرسانی
                </th>
                <th className="operations-column px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  عملیات
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {transfers.map((transfer) => (
                <tr key={transfer.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {transfer.transfer_code}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {transfer.customer?.full_name || "نامشخص"}
                      </div>
                      <div className="text-sm text-gray-500">
                        {transfer.customer?.phone}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {transfer.supplier}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {formatNumber(Number(transfer?.total_weight))}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatJalaliDate(transfer.transfer_date, {
                      includeDate: true,
                    })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatJalaliDate(transfer.created_at, {
                      includeDate: true,
                    })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatJalaliDate(transfer.updated_at as string, {
                      includeDate: true,
                    }) || "-"}
                  </td>
                  <td className="operations-column px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <button
                      onClick={() => handleViewDetails(transfer.id)}
                      className=" text-white p-2 py-1.5 rounded-lg gold-btn-2"
                    >
                      نمایش جزئیات
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default GoldTransferTable;
