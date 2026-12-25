import { User } from "../../utils/types/common.types";
import { useState } from "react";
import ConfirmModal from "../shared/ConfirmModal";
import { TrashIcon } from "../ui/icons";
import Loading from "../ui/elements/Loading";
import formatJalaliDate from "../../utils/formatData";
import { toast } from "react-toastify";

interface UsersTableProps {
  users: User[];
  isLoading?: boolean;
  onDeleteUser: (userId: number) => Promise<void>;
}
const UsersTable = ({ users, isLoading, onDeleteUser }: UsersTableProps) => {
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
  return (
    <div className="overflow-x-auto hide-scrollbar rounded-lg border border-gray-200 shadow-sm">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th
              scope="col"
              className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              نام کاربر
            </th>
            <th
              scope="col"
              className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              موبایل
            </th>
            <th
              scope="col"
              className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              نقش‌ها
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
          {users.map((user) => (
            <tr key={user.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <div className="ml-4">
                    <div className="text-sm font-medium text-gray-900">
                      {user.full_name}
                    </div>
                    <div className="text-sm text-gray-500">
                      @{user.username}
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {user.mobile || "---"}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex flex-wrap gap-1">
                  {user.roles.map((role) => (
                    <span
                      key={role.id}
                      className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800"
                    >
                      {role.display_name}
                    </span>
                  ))}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                  فعال
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                {/* @ts-ignore */}

                {formatJalaliDate(user.updated_at as string, {
                  includeDate: true,
                }) || "-"}
              </td>
              <td className="operations-column px-6 py-4 whitespace-nowrap text-sm font-medium">
                {/* <Link
                  to={`/users/${user.id}`}
                  className="text-blue-600 hover:text-blue-900 ml-3"
                >
                  <EyeIcon />
                </Link> */}
                <button
                  onClick={() => handleDeleteClick(user.id)}
                  className="text-red-600 hover:text-red-900 ml-3"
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
        title="حذف کاربر"
        message="آیا از حذف این کاربر مطمئن هستید؟ این عمل غیرقابل بازگشت است."
      />
    </div>
  );
};

export default UsersTable;
