import { useState } from "react";
import { Message } from "../../utils/types/common.types";
import { TrashIcon } from "../ui/icons";
import ConfirmModal from "../shared/ConfirmModal";
import Loading from "../ui/elements/Loading";
import { toast } from "react-toastify";

interface MessagesTableProps {
  messages: Message[];
  onDeleteMessage: (messageId: number) => Promise<void>;
  isLoading?: boolean;
}

const MessagesTable = ({
  messages,
  onDeleteMessage,
  isLoading,
}: MessagesTableProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMessageId, setSelectedMessageId] = useState<number | null>(
    null
  );

  const handleDeleteClick = (messageId: number) => {
    setSelectedMessageId(messageId);
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedMessageId) {
      await onDeleteMessage(selectedMessageId);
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
            <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              گیرنده
            </th>
            <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              شماره تماس
            </th>
            <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              تاریخ
            </th>
            <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase operations-column tracking-wider">
              عملیات
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {messages.map((message) => (
            <tr key={message.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {message.sender}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {message.phone}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {message.date}
              </td>
              <td className="operations-column px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div className="flex gap-3">
                  {/* <button
                    // onClick={() => handleView(message.id)}
                    className="text-blue-600 hover:text-blue-900"
                  >
                    <EyeIcon />
                  </button> */}
                  <button
                    onClick={() => handleDeleteClick(message.id)}
                    className="text-red-600 hover:text-red-900"
                  >
                    <TrashIcon />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ConfirmModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="حذف پیام"
        message="آیا از حذف این پیام مطمئن هستید؟ این عمل غیرقابل بازگشت است."
      />
    </div>
  );
};

export default MessagesTable;
