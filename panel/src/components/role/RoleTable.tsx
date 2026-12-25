/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Role } from "../../utils/types/common.types";
import { EditIcon, TrashIcon } from "../ui/icons";
import ConfirmModal from "../shared/ConfirmModal";
import CustomInput from "../ui/elements/CustomInput";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import Loading from "../ui/elements/Loading";
import formatJalaliDate from "../../utils/formatData";

interface RoleTableProps {
  roles: Role[];
  onDeleteRole: (roleId: number) => void;
  onUpdateRole: () => void;
  isLoading?: boolean;
}

const RoleSchema = Yup.object().shape({
  name: Yup.string().required("نام نقش الزامی است"),
  display_name: Yup.string().required("نام نمایشی نقش الزامی است"),
});

const RoleTable = ({
  roles,
  onDeleteRole,
  onUpdateRole,
  isLoading,
}: RoleTableProps) => {
  const { callApi } = useApi<any>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  const handleDeleteClick = (roleId: number) => {
    setSelectedRoleId(roleId);
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedRoleId) {
      await onDeleteRole(selectedRoleId);
      setIsModalOpen(false);
    }
  };

  const handleEditClick = (role: Role) => {
    setEditingId(role.id);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  const handleUpdateRole = async (values: any, { setSubmitting }: any) => {
    try {
      const payload = {
        role_id: editingId,
        name: values.name,
        display_name: values.display_name,
      };

      await callApi("put", `${API_ENDPOINTS.ROLES}`, payload);

      await onUpdateRole();
      setEditingId(null);
      toast.success("نقش با موفقیت ویرایش شد.");
    } finally {
      setSubmitting(false);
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
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                نام نقش
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                نام نمایشی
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
            {roles?.map((role) => (
              <tr key={role.id} className="hover:bg-gray-50">
                {editingId === role.id ? (
                  <Formik
                    initialValues={{
                      name: role.name,
                      display_name: role.display_name,
                    }}
                    validationSchema={RoleSchema}
                    onSubmit={handleUpdateRole}
                  >
                    {({ values, handleChange }) => (
                      <>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Form id={`edit-form-${role.id}`}>
                            <CustomInput
                              name="name"
                              value={values.name}
                              onChange={handleChange}
                              className="w-full"
                            />
                          </Form>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <CustomInput
                            name="display_name"
                            value={values.display_name}
                            onChange={handleChange}
                            className="w-full"
                            form={`edit-form-${role.id}`}
                          />
                        </td>
                      </>
                    )}
                  </Formik>
                ) : (
                  <>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-800">
                      {role.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                      {role.display_name}
                    </td>
                  </>
                )}
                <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                  {/* @ts-ignore */}

                  {formatJalaliDate(role.updated_at as string, {
                    includeDate: true,
                  }) || "-"}
                </td>
                <td className="operations-column px-6 py-4 whitespace-nowrap text-sm font-medium flex">
                  {editingId === role.id ? (
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        form={`edit-form-${role.id}`}
                        className="text-green-600 hover:text-green-900 px-2 py-1 bg-green-50 rounded"
                      >
                        ذخیره
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="text-gray-600 hover:text-gray-900 px-2 py-1 bg-gray-50 rounded"
                      >
                        انصراف
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => handleEditClick(role)}
                        className="text-blue-600 hover:text-blue-900 ml-3"
                        title="ویرایش"
                      >
                        <EditIcon />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(role.id)}
                        className="text-red-600 hover:text-red-900 ml-3"
                        title="حذف"
                      >
                        <TrashIcon />
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="حذف نقش"
        message="آیا از حذف این نقش مطمئن هستید؟ این عمل غیرقابل بازگشت است."
      />
    </>
  );
};

export default RoleTable;
