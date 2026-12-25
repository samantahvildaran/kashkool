import { Customer } from "../../utils/types/common.types";
import { Link, useSearchParams } from "react-router";
import { useState } from "react";
import ConfirmModal from "../shared/ConfirmModal";
import { EditIcon, TrashIcon } from "../ui/icons";
import Loading from "../ui/elements/Loading";
import formatJalaliDate from "../../utils/formatData";
import { toast } from "react-toastify";

interface CustomerTableProps {
  customers: Customer[];
  isLoading?: boolean;
  onDeleteUser: (userId: number) => Promise<void>;
  updatedItemId?: number | null;
}

const CustomerTable = ({
  customers,
  isLoading,
  onDeleteUser,
  updatedItemId,
}: CustomerTableProps) => {
  const [searchParams] = useSearchParams();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  const getStatusText = (isActive: string | null) => {
    return isActive ? "فعال" : "غیرفعال";
  };

  const getStatusColor = (isActive: string | null) => {
    return isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800";
  };

  const handleDeleteClick = (userId: number) => {
    setSelectedUserId(userId);
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedUserId) {
      await onDeleteUser(selectedUserId);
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
      <div className="overflow-x-auto hide-scrollbar mt-4">
        <div className="printable-area">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  نام مشتری
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  شماره تماس
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  آدرس
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  وضعیت
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  آخرین بروزرسانی
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider operations-column">
                  عملیات
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {customers?.map((customer) => (
                <tr
                  key={customer.id}
                  className={`hover:bg-gray-50 transition-colors duration-500 ${
                    updatedItemId === customer.id ? "bg-yellow-100" : ""
                  }`}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {customer.full_name}
                    </div>
                    <div className="text-sm text-gray-500">
                      {formatJalaliDate(customer?.created_at, {
                        includeDate: true,
                      })}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {customer.mobile || "ثبت نشده"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {customer.address || "..."}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 text-xs rounded-lg ${getStatusColor(
                        customer.activated_at
                      )}`}
                    >
                      {getStatusText(customer.activated_at)}
                    </span>
                  </td>
                  <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatJalaliDate(customer.updated_at as string, {
                      includeDate: true,
                    }) || "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex gap-4 operations-column">
                    <Link
                      to={`/customers/${customer.id}/edit?backPage=${
                        searchParams.get("page") ?? 1
                      }`}
                      className="text-yellow-600 hover:text-yellow-900"
                    >
                      <EditIcon />
                    </Link>
                    <button
                      onClick={() => handleDeleteClick(customer.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <TrashIcon />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="حذف مشتری"
        message="آیا از حذف این مشتری مطمئن هستید؟ این عمل غیرقابل بازگشت است."
      />
    </>
  );
};

export default CustomerTable;
