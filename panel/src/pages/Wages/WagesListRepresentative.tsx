/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Pagination from "../../components/shared/Pagination";
import { useSearchParams } from "react-router";
import { toast } from "react-toastify";
import WagesTable from "../../components/wages/WagesTable";
import * as Yup from "yup";
import { Form, Formik } from "formik";
import CustomInput from "../../components/ui/elements/CustomInput";
import CustomSelect from "../../components/ui/elements/CustomSelect";
import axiosInstance from "../../services/api/axiosConfig";
import WagesFilters from "../../components/wages/WagesFilters";
import { parseNumber, formatPrice } from "../../utils/helpers";

const WageSchema = Yup.object().shape({
  from: Yup.number()
    .typeError("وزن شروع باید عدد باشد")
    .required("وزن شروع الزامی است")
    .positive("وزن شروع نمی‌تواند منفی باشد"),
  to: Yup.number()
    .typeError("وزن پایان باید عدد باشد")
    .required("وزن پایان الزامی است")
    .positive("وزن پایان نمی‌تواند منفی باشد")
    .min(Yup.ref("from"), "وزن پایان باید بیشتر از وزن شروع باشد"),
  price: Yup.number()
    .typeError("مبلغ اجرت باید عدد باشد")
    .required("مبلغ اجرت الزامی است")
    .positive("مبلغ اجرت نمی‌تواند منفی باشد"),
  category_id: Yup.string().required("دسته‌بندی الزامی است"),
});

function WagesListRepresentative() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const { paginatedData, isLoading, callApi } = useApi<any>();
  const [categories, setCategories] = useState<any[]>([]);
  const [filters, setFilters] = useState({
    category_id: "",
    min_price: "",
    max_price: "",
  });

  const fetchWages = async (page: number = 1) => {
    let url = `${API_ENDPOINTS.WAGES_REP}?paginate=15&page=${page}`;

    if (filters.category_id) url += `&category_id=${filters.category_id}`;
    if (filters.min_price)
      url += `&min_price=${filters.min_price.replace(/,/g, "")}`;
    if (filters.max_price)
      url += `&max_price=${filters.max_price.replace(/,/g, "")}`;

    await callApi("get", url, undefined, true);
    setSearchParams({ page: page.toString() });
  };

  // برای دریافت دسته‌بندی‌ها
  const fetchCategories = async () => {
    const response = await axiosInstance.get<{
      data: any[];
    }>(API_ENDPOINTS.CATEGORIES);
    setCategories(response?.data?.data);
  };

  useEffect(() => {
    fetchWages(currentPage);
    fetchCategories();
  }, [currentPage]);

  useEffect(() => {
    setCurrentPage(1);
    fetchWages(1);
  }, [filters]);

  const handlePageChange = async (page: number) => {
    setCurrentPage(page);
  };

  // برای حذف اجرت
  const handleDeleteWage = async (wageId: number) => {
    await callApi("delete", `${API_ENDPOINTS.WAGES_REP}?id=${wageId}`);
    await fetchWages(currentPage);
    toast.success("اجرت با موفقیت حذف شد.");
  };

  // برای ایجاد اجرت جدید
  const handleCreateWage = async (values: any, { resetForm }: any) => {
    const formattedValues = {
      ...values,
      from: parseNumber(values.from),
      to: parseNumber(values.to),
      price: parseNumber(values.price),
    };
    await callApi("post", API_ENDPOINTS.WAGES_REP, formattedValues);
    await fetchWages(currentPage);
    resetForm();
    toast.success("اجرت با موفقیت ثبت شد.");
  };

  // تغییرات فیلترها
  const handleFilterChange = (newFilters: {
    category_id?: string;
    min_price?: string;
    max_price?: string;
  }) => {
    setFilters((prev) => ({
      ...prev,
      ...newFilters,
    }));
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">ثبت اجرت پارسیان</h1>
      <p className="text-gray-500 mb-6">مدیریت اجرت‌های فروشگاه</p>

      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-lg font-bold mb-4">ایجاد اجرت جدید</h2>
        <Formik
          initialValues={{ from: "", to: "", price: "", category_id: "" }}
          validationSchema={WageSchema}
          onSubmit={handleCreateWage}
        >
          {({ values, errors, touched, handleChange }) => (
            <Form className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  وزن از
                </label>
                <CustomInput
                  name="from"
                  placeholder="1.000"
                  className="w-full text-left"
                  value={values.from}
                  onChange={handleChange}
                  onInput={(e: React.ChangeEvent<HTMLInputElement>) => {
                    e.target.value = e.target.value.replace(/[^0-9.]/g, "");
                  }}
                />
                {errors.from && touched.from && (
                  <div className="mt-1 text-sm text-red-600">{errors.from}</div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  وزن تا
                </label>
                <CustomInput
                  name="to"
                  placeholder="1.000"
                  className="w-full text-left"
                  value={values.to}
                  onChange={handleChange}
                  onInput={(e: React.ChangeEvent<HTMLInputElement>) => {
                    e.target.value = e.target.value.replace(/[^0-9.]/g, "");
                  }}
                />
                {errors.to && touched.to && (
                  <div className="mt-1 text-sm text-red-600">{errors.to}</div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  اجرت (ریال)
                </label>
                <CustomInput
                  name="price"
                  placeholder="1.000.000"
                  className="w-full text-left"
                  type="text"
                  value={formatPrice(values.price)}
                  onChange={handleChange}
                  onInput={(e: React.ChangeEvent<HTMLInputElement>) => {
                    e.target.value = e.target.value.replace(/[^0-9.]/g, "");
                  }}
                />
                {errors.price && touched.price && (
                  <div className="mt-1 text-sm text-red-600">
                    {errors.price}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  دسته‌بندی
                </label>
                <CustomSelect name="category_id">
                  <option selected disabled value="">
                    انتخاب
                  </option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </CustomSelect>
              </div>

              <div className="flex items-end md:col-span-4">
                <button
                  type="submit"
                  className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
                >
                  ایجاد اجرت
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md">
        <WagesFilters
          categories={categories}
          onFilterChange={handleFilterChange}
        />
        <WagesTable
          wages={paginatedData?.data || []}
          categories={categories}
          onDeleteWage={handleDeleteWage}
          onUpdateCategory={() => fetchWages(currentPage)}
          isLoading={isLoading}
          isRep={true}
        />
      </div>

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
}

export default WagesListRepresentative;
