import { Discount } from "../../utils/types/common.types";
import { useState } from "react";
import ConfirmModal from "../shared/ConfirmModal";
import { EditIcon, TrashIcon } from "../ui/icons";
import { Link, useSearchParams } from "react-router";
import Loading from "../ui/elements/Loading";
import formatJalaliDate from "../../utils/formatData";
import { toast } from "react-toastify";

interface DiscountsTableProps {
  discounts: Discount[];
  isLoading?: boolean;
  onDeleteDiscount: (discountId: number) => Promise<void>;
}

const DiscountsTable = ({
  discounts,
  isLoading,
  onDeleteDiscount,
}: DiscountsTableProps) => {
  const [searchParams] = useSearchParams();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDiscountId, setSelectedDiscountId] = useState<number | null>(
    null
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("fa-IR");
  };

  const getStatusText = (activatedAt: string | null) => {
    return activatedAt ? "فعال" : "غیرفعال";
  };

  const getStatusColor = (activatedAt: string | null) => {
    return activatedAt
      ? "bg-green-100 text-green-800"
      : "bg-red-100 text-red-800";
  };

  const handleDeleteClick = (discountId: number) => {
    setSelectedDiscountId(discountId);
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedDiscountId) {
      await onDeleteDiscount(selectedDiscountId);
      setIsModalOpen(false);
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
    <>
      <div className="overflow-x-auto hide-scrollbar rounded-lg border border-gray-200 shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                نام
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                کد تخفیف
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                میزان تخفیف
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                حداقل قیمت
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                وضعیت
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                تاریخ شروع
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                تاریخ انقضا
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                محدودیت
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
            {discounts?.map((discount) => (
              <tr key={discount.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {discount.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {discount.code}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {parseInt(discount.discount_value.toString())}
                  {discount?.discount_type?.name == "نقدی" ? "" : "%"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {Math.trunc(Number(discount.minimum_price || 0))
                    .toLocaleString()
                    .replaceAll(",", "/")}{" "}
                  ریال
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${getStatusColor(
                      discount.activated_at
                    )}`}
                  >
                    {getStatusText(discount.activated_at)}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatJalaliDate(discount.starts_at, { includeDate: true })}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatJalaliDate(discount.expires_at, { includeDate: true })}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {discount.usage_limit
                    ? `${discount.usage_count}/${discount.usage_limit}`
                    : "نامحدود"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {/* @ts-ignore */}

                  {formatJalaliDate(discount.updated_at as string, {
                    includeDate: true,
                  }) || "-"}
                </td>
                <td className="operations-column px-6 py-4 whitespace-nowrap text-sm font-medium flex gap-4">
                  <Link
                    to={`/discounts/${discount.id}/edit?backPage=${
                      searchParams.get("page") ?? 1
                    }`}
                    className="text-blue-600 hover:text-blue-900"
                  >
                    <EditIcon />
                  </Link>
                  <button
                    onClick={() => handleDeleteClick(discount.id)}
                    className="text-red-600 hover:text-red-900"
                  >
                    <TrashIcon />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <ConfirmModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onConfirm={handleConfirmDelete}
          title="حذف تخفیف"
          message="آیا از حذف این تخفیف مطمئن هستید؟ این عمل غیرقابل بازگشت است."
        />
      </div>
    </>
  );
};

export default DiscountsTable;
