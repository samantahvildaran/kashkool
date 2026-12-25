import { User } from "../../utils/types/common.types";
import { Link, useSearchParams } from "react-router";
import { useState } from "react";
import ConfirmModal from "../shared/ConfirmModal";
import { EditIcon, TrashIcon } from "../ui/icons";
import Loading from "../ui/elements/Loading";
import formatJalaliDate from "../../utils/formatData";
import { toast } from "react-toastify";

interface SellerTableProps {
  sellers: User[];
  isLoading?: boolean;
  onDeleteUser: (userId: number) => Promise<void>;
}

const SellerTable = ({
  sellers,
  isLoading,
  onDeleteUser,
}: SellerTableProps) => {
  const [searchParams] = useSearchParams();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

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

  const getStatusText = (activatedAt: string | null) => {
    return activatedAt ? "فعال" : "غیرفعال";
  };
  const getStatusColor = (activatedAt: string | null) => {
    return activatedAt
      ? "bg-green-100 text-green-800"
      : "bg-red-100 text-red-800";
  };

  return (
    <>
      <div className="overflow-x-auto hide-scrollbar mt-4">
        <div className="printable-area">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  نام فروشنده
                </th>
                <th
                  scope="col"
                  className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  نام کاربری
                </th>
                <th
                  scope="col"
                  className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  شماره تماس
                </th>
                <th
                  scope="col"
                  className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  وضعیت
                </th>
                <th
                  scope="col"
                  className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  آخرین بروزرسانی
                </th>
                <th
                  scope="col"
                  className="operations-column px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  عملیات
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sellers?.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {user.full_name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {user?.username}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {user.mobile || "---"}
                  </td>
                  <td
                    className={`px-6 py-4 whitespace-nowrap text-sm text-gray-500`}
                  >
                    <span
                      className={`px-3 py-1 text-xs rounded-full ${getStatusColor(
                        user.activated_at
                      )}`}
                    >
                      {getStatusText(user.activated_at)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {/* @ts-ignore */}

                    {formatJalaliDate(user.updated_at || "", {
                      includeDate: true,
                    }) || "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex gap-4 operations-column">
                    {/* <Link
                    to={`/sellers/${user.id}`}
                    className="text-blue-600 hover:text-blue-900"
                  >
                    <EyeIcon />
                  </Link> */}
                    <Link
                      to={`/users/${user.id}/edit?backPage=${
                        searchParams.get("page") ?? 1
                      }`}
                      className="text-yellow-600 hover:text-yellow-900"
                    >
                      <EditIcon />
                    </Link>
                    <button
                      onClick={() => handleDeleteClick(user.id)}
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
        title="حذف فروشنده"
        message="آیا از حذف این فروشنده مطمئن هستید؟ این عمل غیرقابل بازگشت است."
      />
    </>
  );
};

export default SellerTable;
