/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { Role } from "../../utils/types/common.types";
import { toast } from "react-toastify";
import RoleTable from "../../components/role/RoleTable";
import * as Yup from "yup";
import { Form, Formik } from "formik";
import CustomInput from "../../components/ui/elements/CustomInput";
import axiosInstance from "../../services/api/axiosConfig";
import useApi from "../../hooks/useApi";

const RoleSchema = Yup.object().shape({
  name: Yup.string().required("نام نقش الزامی است"),
  display_name: Yup.string().required("نام نمایشی نقش الزامی است"),
  permissions: Yup.array().min(1, "حداقل یک دسترسی باید انتخاب شود"),
});

function RoleList() {
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [roleList, setRoleList] = useState<Role[]>([]);
  const { isLoading, callApi } = useApi<Role>();
  const fetchRoles = async () => {
    const response = await axiosInstance.get<{
      data: Role[];
    }>(`${API_ENDPOINTS.ROLES}`);
    setRoleList(response?.data?.data);
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleDeleteRole = async (roleId: number) => {
    await callApi("delete", `${API_ENDPOINTS.ROLES}?role_id=${roleId}`);
    await fetchRoles();
    toast.success("نقش با موفقیت حذف شد.");
  };

  const handleCreateRole = async (values: any, { resetForm }: any) => {
    const payload = {
      name: values.name,
      display_name: values.display_name,
      permissions: selectedPermissions,
    };

    await callApi("post", API_ENDPOINTS.ROLES, payload);

    await fetchRoles();
    resetForm();
    setSelectedPermissions([]);
    toast.success("نقش با موفقیت ایجاد شد.");
  };
  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">لیست نقش‌های سیستم</h1>
      <p className="text-gray-500 mb-6">مدیریت نقش‌ها و دسترسی‌های کاربران</p>

      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-lg font-bold mb-4">ایجاد نقش جدید</h2>
        <Formik
          initialValues={{ name: "", display_name: "" }}
          validationSchema={RoleSchema}
          onSubmit={handleCreateRole}
        >
          {() => (
            <Form className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  نام نقش
                </label>
                <CustomInput
                  name="name"
                  placeholder="نام نقش"
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  نام نمایشی
                </label>
                <CustomInput
                  name="display_name"
                  placeholder="نام نمایشی نقش"
                  className="w-full"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
                >
                  ایجاد نقش
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md">
        <RoleTable
          roles={roleList || []}
          onDeleteRole={handleDeleteRole}
          onUpdateRole={fetchRoles}
          isLoading={isLoading}
        />
      </div>
    </Layout>
  );
}

export default RoleList;
