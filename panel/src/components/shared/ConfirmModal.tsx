import Modal from "../ui/elements/Modal";

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
}

const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = "تایید حذف",
  message = "آیا از حذف این کالا مطمئن هستید؟",
}: ConfirmModalProps) => {
  return (
    <Modal width="400px" isOpen={isOpen} onClose={onClose}>
      <div className="flex flex-col justify-center items-center h-full p-4">
        <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4 text-center">
          <h3 className="text-xl font-bold leading-6 text-gray-900">{title}</h3>
          <div className="mt-2">
            <p className="text-sm text-gray-500">{message}</p>
          </div>
        </div>
        <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse justify-center gap-4">
          <button
            type="button"
            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-5 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none sm:w-auto sm:text-sm"
            onClick={onConfirm}
          >
            حذف
          </button>
          <button
            type="button"
            className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-5 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:w-auto sm:text-sm"
            onClick={onClose}
          >
            انصراف
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmModal;
