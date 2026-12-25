/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Pagination from "../../components/shared/Pagination";
import { useSearchParams } from "react-router";
import { toast } from "react-toastify";
import * as Yup from "yup";
import { Form, Formik } from "formik";
import CustomInput from "../../components/ui/elements/CustomInput";
import SliderTable from "../../components/slider/SliderTable";

const SliderSchema = Yup.object().shape({
  name: Yup.string().required("نام اسلایدر الزامی است"),
  slug: Yup.string().required("اسلاگ الزامی است"),
  link: Yup.string().url("لینک معتبر نیست").required("لینک الزامی است"),
  image: Yup.mixed()
    .nullable()
    .test(
      "fileSize",
      "حجم فایل بیش از حد مجاز است (حداکثر 5 مگابایت)",
      (value) => {
        if (!value) return true;
        return (value as File).size <= 7 * 1024 * 1024;
      }
    )
    .test("fileType", "فرمت فایل نامعتبر است", (value) => {
      if (!value) return true;
      return ["image/jpeg", "image/png", "image/gif", "image/webp"].includes(
        (value as File).type
      );
    })
    .required("تصویر الزامی است"),
});

function SliderList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const { paginatedData, isLoading, callApi } = useApi<any>();

  const fetchSliders = async (page: number = 1) => {
    const url = `${API_ENDPOINTS.SLIDERS}?paginate=15&page=${page}`;
    await callApi("get", url, undefined, true);
    setSearchParams({ page: page.toString() });
  };

  useEffect(() => {
    fetchSliders(currentPage);
  }, [currentPage]);

  const handlePageChange = async (page: number) => {
    setCurrentPage(page);
  };

  const handleDeleteSlider = async (sliderId: number) => {
    await callApi("delete", `${API_ENDPOINTS.SLIDERS}/${sliderId}`);
    await fetchSliders(currentPage);
    toast.success("اسلایدر با موفقیت حذف شد.");
  };

  const handleCreateSlider = async (
    values: any,
    { resetForm, setSubmitting }: any
  ) => {
    try {
      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("slug", values.slug);
      formData.append("link", values.link);

      if (values.image) {
        formData.append("image", values.image);
      }

      await callApi("post", API_ENDPOINTS.SLIDERS, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      await fetchSliders(currentPage);
      resetForm();
      toast.success("اسلایدر با موفقیت ایجاد شد.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">لیست اسلایدرها</h1>
      <p className="text-gray-500 mb-6">مدیریت اسلایدرهای فروشگاه</p>

      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-lg font-bold mb-4">ایجاد اسلایدر جدید</h2>
        <Formik
          initialValues={{ name: "", slug: "", link: "", image: null }}
          validationSchema={SliderSchema}
          onSubmit={handleCreateSlider}
        >
          {({ values, setFieldValue, isSubmitting, touched, errors }) => (
            <Form className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  نام اسلایدر
                </label>
                <CustomInput
                  name="name"
                  placeholder="نام اسلایدر"
                  className="w-full"
                />
                {touched.name && errors.name && (
                  <div className="mt-1 text-sm text-red-600">{errors.name}</div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  اسلاگ
                </label>
                <CustomInput
                  name="slug"
                  placeholder="اسلاگ"
                  className="w-full"
                />
                {touched.slug && errors.slug && (
                  <div className="mt-1 text-sm text-red-600">{errors.slug}</div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  لینک
                </label>
                <CustomInput
                  name="link"
                  placeholder="https://example.com"
                  className="w-full"
                />
                {touched.link && errors.link && (
                  <div className="mt-1 text-sm text-red-600">{errors.link}</div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  تصویر اسلایدر
                </label>
                <div className="relative">
                  <input
                    id="image-upload"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setFieldValue("image", e.target.files[0]);
                      }
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div className="border-2 border-dashed border-gray-300 rounded-md p-4 text-center hover:border-blue-500 transition-colors h-24 flex items-center justify-center flex-col">
                    {values.image ? (
                      <div className="relative">
                        <img
                          src={URL.createObjectURL(values.image)}
                          alt="Slider Preview"
                          className="w-20 h-16 object-cover mx-auto rounded"
                        />
                        <button
                          type="button"
                          onClick={() => setFieldValue("image", null)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs z-20"
                        >
                          ×
                        </button>
                      </div>
                    ) : (
                      <>
                        <svg
                          className="mx-auto h-12 w-12 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                          ></path>
                        </svg>
                        <p className="mt-1 text-sm text-gray-600">
                          تصویر را انتخاب یا اینجا رها کنید
                        </p>
                      </>
                    )}
                  </div>
                  {touched.image && errors.image && (
                    <div className="mt-1 text-sm text-red-600">
                      {errors.image}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 w-full disabled:opacity-50"
                >
                  {isSubmitting ? "در حال ایجاد..." : "ایجاد اسلایدر"}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md">
        <SliderTable
          sliders={paginatedData?.data || []}
          onDeleteSlider={handleDeleteSlider}
          onUpdateSlider={() => fetchSliders(currentPage)}
          isLoading={isLoading}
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

export default SliderList;
