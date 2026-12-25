//@ts-nocheck
import { WarehouseTransfer } from "../../services/dto/warehouse.dto";
import formatJalaliDate from "../../utils/formatData";
import ImageWithLoader from "../shared/ImageWithLoader";
import Loading from "../ui/elements/Loading";

interface WarehouseTransfersTableProps {
  transfers: WarehouseTransfer[];
  isLoading?: boolean;
}

const WarehouseTransfersTable = ({
  transfers,
  isLoading,
}: WarehouseTransfersTableProps) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("fa-IR");
  };

  const getDirectionText = (direction: string) => {
    switch (direction) {
      case "warehouse_to_inventory":
        return "عمده به خرده";
      case "inventory_to_warehouse":
        return "خرده به عمده";
      default:
        return direction;
    }
  };

  const getDirectionColor = (direction: string) => {
    switch (direction) {
      case "warehouse_to_inventory":
        return "bg-red-100 text-red-800";
      case "inventory_to_warehouse":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loading />
      </div>
    );
  }

  return (
    <div className="overflow-x-auto hide-scrollbar rounded-lg border border-gray-200 shadow-sm">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              تصویر محصول
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              نام محصول
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              تعداد
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              نوع انتقال
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              تاریخ انتقال
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {transfers?.map((transfer) => (
            <tr key={transfer.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <ImageWithLoader
                  src={transfer.product?.pictures[0].link}
                  onError={(e) =>
                    (e.currentTarget.src = "/images/default-image.png")
                  }
                  alt={transfer.product?.name || "محصول"}
                />
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {transfer.product?.name || "نام محصول موجود نیست"}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {transfer.quantity?.toLocaleString().replaceAll(",", "/")} عدد
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span
                  className={`px-2 py-1 text-xs rounded-full ${getDirectionColor(
                    transfer.direction
                  )}`}
                >
                  {getDirectionText(transfer.direction)}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {formatJalaliDate(transfer.transfer_date, {includeDate: true})}
              </td>
            </tr>
          ))}
          {(!transfers || transfers.length === 0) && (
            <tr>
              <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                انتقالی یافت نشد
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default WarehouseTransfersTable;
