import { WarehouseStockItem } from "../../services/dto/warehouse.dto";
import formatJalaliDate from "../../utils/formatData";
import ImageWithLoader from "../shared/ImageWithLoader";
import Loading from "../ui/elements/Loading";

interface WarehouseTableProps {
  warehouseItems: WarehouseStockItem[];
  isLoading?: boolean;
}

const WarehouseTable = ({ warehouseItems, isLoading }: WarehouseTableProps) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("fa-IR");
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
              تاریخ ایجاد
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              آخرین بروزرسانی
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {warehouseItems?.map((item) => (
            <tr key={item.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <ImageWithLoader
                  // @ts-ignore
                  src={item?.product?.pictures[0]?.link}
                  onError={(e) =>
                    (e.currentTarget.src = "/images/default-image.png")
                  }
                  alt={item.product?.name || "محصول"}
                />
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {item.product?.name || "نام محصول موجود نیست"}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {item.quantity?.toLocaleString().replaceAll(",", "/")} عدد
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {formatJalaliDate(item.created_at, {includeDate: true})}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {formatJalaliDate(item.updated_at, {includeDate: true})}
              </td>
            </tr>
          ))}
          {(!warehouseItems || warehouseItems.length === 0) && (
            <tr>
              <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                موجودی‌ای یافت نشد
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default WarehouseTable;
