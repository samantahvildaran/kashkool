// @ts-nocheck
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import useApi from "../../hooks/useApi";
import UsersTable from "../../components/users/UsersTable";
import Pagination from "../../components/shared/Pagination";
import { Role, User } from "../../utils/types/common.types";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Layout from "../../components/shared/Layout";
import { useSearchParams } from "react-router";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import { toast } from "react-toastify";
import CustomSelect from "../../components/ui/elements/CustomSelect";
import axiosInstance from "../../services/api/axiosConfig";

const RoleSchema = Yup.object().shape({
  user_id: Yup.string().required("انتخاب کاربر الزامی است"),
  role_ids: Yup.string().required("یک نقش باید انتخاب شود"),
});

const RolesList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const { paginatedData, isLoading, callApi } = useApi<User>();
  const [roleList, setRoleList] = useState<Role[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const fetchUsers = async (page: number = 1) => {
    await callApi(
      "get",
      `${API_ENDPOINTS.USERS}?paginate=15&page=${page}&per_page=1`,
      undefined,
      true
    );
    setSearchParams({ page: page.toString() });
  };
  const fetchRoles = async () => {
    const response = await axiosInstance.get<{
      data: Role[];
    }>(`${API_ENDPOINTS.ROLES}`);
    setRoleList(response?.data?.data);
  };
  const fetchAllUsers = async () => {
    const response = await axiosInstance.get<{
      data: User[];
    }>(`${API_ENDPOINTS.USERS}`);
    setAllUsers(response?.data?.data);
  };
  useEffect(() => {
    fetchUsers(currentPage);
    fetchAllUsers();
  }, [currentPage]);
  useEffect(() => {
    fetchRoles();
  }, []);
  const handlePageChange = async (page: number) => {
    setCurrentPage(page);
  };
  const handleCreateRole = async (values: any, { resetForm }: any) => {
    const payload = {
      user_id: values.user_id,
      role_ids: [values.role_ids],
    };

    await callApi("post", API_ENDPOINTS.ASSIGN_ROLE, payload);

    await fetchUsers();
    resetForm();
    toast.success("نقش با موفقیت تخصیص شد.");
  };

  const handleDeleteUser = async (userId: number) => {
    await callApi("delete", `${API_ENDPOINTS.USERS}?user_id=${userId}`);
    await fetchUsers(currentPage);
    toast.success("حذف کاربر با موفقیت انجام شد.");
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">مدیریت کاربران</h1>
      <p className="text-gray-500 mb-6">
        کاربرانی که در سیستم شما فعال هستند در اینجا نمایش داده می‌شوند
      </p>
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-lg font-bold mb-4">تخصیص نقش جدید</h2>
        <Formik
          initialValues={{ user_id: "", role_ids: "" }}
          validationSchema={RoleSchema}
          onSubmit={handleCreateRole}
        >
          {({ values, setFieldValue }) => (
            <Form className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  نقش
                </label>
                <CustomSelect
                  name="role_ids"
                  value={values.role_ids}
                  onChange={(e) => setFieldValue("role_ids", e.target.value)}
                >
                  <option value="">نقش را انتخاب کنید</option>
                  {roleList?.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </CustomSelect>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  کاربر
                </label>
                <CustomSelect
                  name="user_id"
                  value={values.user_id}
                  onChange={(e) => setFieldValue("user_id", e.target.value)}
                >
                  <option value="">کاربر را انتخاب کنید</option>
                  {allUsers?.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.full_name}
                    </option>
                  ))}
                </CustomSelect>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
                >
                  تخصیص نقش
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
      <UsersTable
        onDeleteUser={handleDeleteUser}
        users={paginatedData?.data || []}
        isLoading={isLoading}
      />

      {paginatedData && (
        <div className="mt-6">
          <Pagination
            currentPage={paginatedData.current_page}
            lastPage={paginatedData.last_page}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </Layout>
  );
};

export default RolesList;
