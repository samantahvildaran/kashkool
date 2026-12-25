/* eslint-disable @typescript-eslint/no-explicit-any */
import Layout from "../../components/shared/Layout";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import CustomInput from "../../components/ui/elements/CustomInput";
import CustomSelect from "../../components/ui/elements/CustomSelect";
import CustomTextarea from "../../components/ui/elements/CustomTextarea";
import useApi from "../../hooks/useApi";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import MessagesTable from "../../components/customer-club/MessagesTable";
import Pagination from "../../components/shared/Pagination";
import { Message } from "../../utils/types/common.types";
import useDebounce from "../../hooks/useDebounce";

const MessageSchema = Yup.object().shape({
  phone: Yup.string()
    .required("شماره تماس الزامی است")
    .matches(/^09[0-9]{9}$/, "شماره تماس معتبر نیست"),
  sender: Yup.string().required("گیرنده الزامی است"),
  content: Yup.string()
    .required("متن پیام الزامی است")
    .min(10, "متن پیام باید حداقل ۱۰ کاراکتر باشد"),
});

function SendMessage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [initialLoad, setInitialLoad] = useState(true);
  const { callApi, isLoading, data, paginatedData } = useApi<Message>();

  const [filters, setFilters] = useState({
    phone: "",
    sender: "",
    status: "",
  });

  const debouncedPhone = useDebounce(filters.phone, 1000);
  const debouncedSender = useDebounce(filters.sender, 1000);

  const initialValues = {
    phone: "",
    sender: "تست",
    content: "",
  };

  const fetchMessages = async (page: number = 1) => {
    let url = `${API_ENDPOINTS.SMS_SETTINGS}?paginate=15&page=${page}`;

    if (debouncedPhone) url += `&phone=${debouncedPhone}`;
    if (debouncedSender) url += `&sender=${debouncedSender}`;
    if (filters.status) url += `&status=${filters.status}`;

    await callApi("get", url, undefined, true);
    setSearchParams({ page: page.toString() });
  };
  const handleSubmit = async (values: any, { setSubmitting }: any) => {
    try {
      const payload = {
        ...values,
      };
      await callApi("post", API_ENDPOINTS.SMS_SETTINGS, payload);
      setSubmitting(false);
    } catch (err) {
      setSubmitting(false);
    }
  };
  useEffect(() => {
    if (initialLoad) {
      fetchMessages(currentPage);
      setInitialLoad(false);
    }
  }, []);

  useEffect(() => {
    if (!initialLoad) {
      fetchMessages(currentPage);
    }
  }, [currentPage]);

  useEffect(() => {
    if (!initialLoad) {
      setCurrentPage(1);
      fetchMessages(1);
    }
  }, [debouncedPhone, debouncedSender]);

  useEffect(() => {
    if (!initialLoad) {
      setCurrentPage(1);
      fetchMessages(1);
    }
  }, [filters.status]);

  useEffect(() => {
    if (data) {
      toast.success("پیام با موفقیت ارسال شد.");
      fetchMessages(currentPage);
    }
  }, [data]);

  const handlePageChange = async (page: number) => {
    setCurrentPage(page);
  };

  const handleFilterChange = (name: string, value: string) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleDeleteMessage = async (messageId: number) => {
    await callApi("delete", `${API_ENDPOINTS.SMS_SETTINGS}/${messageId}`);
    await fetchMessages(currentPage);
    toast.success("حذف پیام با موفقیت انجام شد.");
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-bold mb-2">ارسال پیام</h1>
          <p className="text-gray-500 mb-6">
            در اینجا می‌توانید پیام خود را ارسال کنید
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-bold mb-6">اطلاعات پیام و ارسال</h2>
          <Formik
            initialValues={initialValues}
            validationSchema={MessageSchema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting, values, errors, touched, setFieldValue }) => (
              <Form>
                <div className="grid grid-cols-12 gap-4 mb-5">
                  <div className="md:col-span-6 col-span-12">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      شماره تماس
                    </label>
                    <CustomInput
                      name="phone"
                      type="tel"
                      maxLength={11}
                      placeholder="09xxxxxxxxx"
                      className="w-full"
                      dir="ltr"
                      value={values.phone}
                      onChange={(e) => setFieldValue("phone", e.target.value)}
                    />
                    {touched.phone && errors.phone && (
                      <div className="mt-1 text-sm text-red-600">
                        {errors.phone}
                      </div>
                    )}
                  </div>
                  <div className="md:col-span-6 col-span-12">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      گیرنده
                    </label>
                    <CustomSelect
                      name="sender"
                      value={values.sender}
                      onChange={(e) => setFieldValue("sender", e.target.value)}
                      className={`w-full ${
                        touched.sender && errors.sender ? "border-red-500" : ""
                      }`}
                    >
                      <option value="تست">تست</option>
                      <option value="تست 2">تست 2</option>
                    </CustomSelect>
                    {touched.sender && errors.sender && (
                      <div className="mt-1 text-sm text-red-600">
                        {errors.sender}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mb-5">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    متن پیام
                  </label>
                  <CustomTextarea
                    name="content"
                    placeholder="متن پیام ..."
                    className="w-full"
                    value={values.content}
                    onChange={(e) => setFieldValue("content", e.target.value)}
                  />
                  {touched.content && errors.content && (
                    <div className="mt-1 text-sm text-red-600">
                      {errors.content}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || isLoading}
                  className="bg-[#a27a25] text-white py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50  gold-btn"
                >
                  {isSubmitting || isLoading ? "در حال ارسال..." : "ارسال پیام"}
                </button>
              </Form>
            )}
          </Formik>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-md mt-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                شماره تماس
              </label>
              <input
                name="phone"
                maxLength={11}
                placeholder="جستجو بر اساس شماره"
                value={filters.phone}
                onChange={(e) => handleFilterChange("phone", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                گیرنده
              </label>
              <select
                name="sender"
                value={filters.sender}
                onChange={(e) => handleFilterChange("sender", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">همه</option>
                <option value="تست">تست</option>
                <option value="تست 2">تست 2</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                وضعیت
              </label>
              <select
                name="status"
                value={filters.status}
                onChange={(e) => handleFilterChange("status", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">همه</option>
                <option value="delivered">تحویل شده</option>
                <option value="failed">ناموفق</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-bold mb-6">لیست ارسال پیام</h2>
          <p className="text-gray-500 mb-4">
            لیستی از تمام پیام‌های ارسالی شما
          </p>
          <MessagesTable
            messages={paginatedData?.data || []}
            onDeleteMessage={handleDeleteMessage}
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
        </div>
      </div>
    </Layout>
  );
}

export default SendMessage;
