/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Pagination from "../../components/shared/Pagination";
import { Category, Formula } from "../../utils/types/common.types";
import { useSearchParams } from "react-router";
import { toast } from "react-toastify";
import CategoryTable from "../../components/category/CategoryTable";
import * as Yup from "yup";
import { Form, Formik } from "formik";
import CustomInput from "../../components/ui/elements/CustomInput";
import SvgUpload from "../../components/ui/elements/SvgUpload";
import axiosInstance from "../../services/api/axiosConfig";
import CustomSelect from "../../components/ui/elements/CustomSelect";
// import { getCookie } from "../../utils/helpers";

const CategorySchema = Yup.object().shape({
  name: Yup.string().required("نام دسته‌بندی الزامی است"),
  type_id: Yup.string().required("انتخاب نوع الزامی است"),
  formula_id: Yup.string().required("انتخاب فرمول الزامی است"),
});
function CategoryList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [uploadKey, setUploadKey] = useState(Date.now());
  const { paginatedData, isLoading, callApi } = useApi<Category>();
  const [categoryTypes, setCategoryTypes] = useState<Formula[]>([]);
  const [formulaList, setFormulaList] = useState<Formula[]>([]);

  const fetchCategories = async (page: number = 1) => {
    const url = `${API_ENDPOINTS.CATEGORIES}?paginate=15&page=${page}`;

    await callApi("get", url, undefined, true);
    setSearchParams({ page: page.toString() });
  };
  const fetchCategoryTypes = async () => {
    const response = await axiosInstance.get<{
      data: Formula[];
    }>(`${API_ENDPOINTS.TYPES}?category=category_type`);
    setCategoryTypes(response?.data?.data);
  };
  const fetchFormula = async () => {
    const response = await axiosInstance.get<{
      data: Formula[];
    }>(`${API_ENDPOINTS.TYPES}?category=formula_type`);
    setFormulaList(response?.data?.data);
  };
  useEffect(() => {
    fetchCategories(currentPage);
    fetchCategoryTypes();
    fetchFormula();
  }, [currentPage]);

  const handlePageChange = async (page: number) => {
    setCurrentPage(page);
  };

  const handleDeleteCategory = async (productId: number) => {
    await callApi(
      "delete",
      `${API_ENDPOINTS.CATEGORIES}?category_id=${productId}`
    );
    await fetchCategories(currentPage);
    toast.success("حذف دسته بندی با موفقیت انجام شد.");
  };
  const handleCreateCategory = async (values: any, { resetForm }: any) => {
    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("type_id", values.type_id);
    formData.append("formula_id", values.formula_id);
    formData.append("activated_at", "true");

    if (values.image) {
      formData.append(
        "image",
        new File([values.image], values.image.name, {
          type: "image/svg+xml",
        }),
        values.image.name
      );
    }

    await callApi("post", API_ENDPOINTS.CATEGORIES, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
        // Authorization: `Bearer ${getCookie("token")}`,
      },
    });

    await fetchCategories(currentPage);
    resetForm();
    setUploadKey(Date.now());
    toast.success("دسته‌بندی با موفقیت ایجاد شد.");
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">لیست دسته بندی ها</h1>
      <p className="text-gray-500 mb-6">مدیریت دسته بندی های فروشگاه</p>
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-lg font-bold mb-4">ایجاد دسته‌بندی جدید</h2>
        <Formik
          initialValues={{ name: "", image: null, type_id: "", formula_id: "" }}
          validationSchema={CategorySchema}
          onSubmit={handleCreateCategory}
        >
          {({ setFieldValue }) => (
            <Form className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  نام دسته‌بندی
                </label>
                <CustomInput
                  name="name"
                  placeholder="نام دسته‌بندی"
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  انتخاب نوع
                </label>
                <CustomSelect name="type_id">
                  <option selected disabled value="">
                    انتخاب
                  </option>
                  {categoryTypes.map((type) => (
                    <option value={type?.id}>{type?.name}</option>
                  ))}
                </CustomSelect>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  انتخاب فرمول
                </label>
                <CustomSelect name="formula_id">
                  <option selected disabled value="">
                    انتخاب
                  </option>
                  {formulaList.map((type) => (
                    <option value={type?.id}>{type?.name}</option>
                  ))}
                </CustomSelect>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  آیکون (SVG)
                </label>
                <SvgUpload
                  key={uploadKey}
                  onFilesChange={(file) => setFieldValue("image", file)}
                  accept="image/svg+xml"
                />
              </div>

              <div className="flex items-end w-full">
                <button
                  type="submit"
                  className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
                >
                  ایجاد دسته‌بندی
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
      <div className="bg-white p-4 rounded-lg shadow-md">
        <CategoryTable
          categories={paginatedData?.data || []}
          onDeleteCategory={handleDeleteCategory}
          onUpdateCategory={() => fetchCategories(currentPage)}
          isLoading={isLoading}
          categoryTypes={categoryTypes}
          formulaList={formulaList}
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

export default CategoryList;
