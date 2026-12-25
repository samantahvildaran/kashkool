/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { ArrorLeft } from "../../components/icons";
import MainLayout from "../../components/MainLayout";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import axiosInstance from "../../services/api/axiosConfig";
import { useNavigate } from "react-router";
import useApi from "../../hooks/useApi";
import { toast } from "react-toastify";
import Loader from "../../components/Loader";

interface ProfileData {
  full_name: string;
  address: string;
}

const validationSchema = Yup.object().shape({
  full_name: Yup.string().required("نام الزامی است"),
  address: Yup.string().required("آدرس الزامی است"),
});

function ProfileEditPage() {
  const [initialData, setInitialData] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { callApi } = useApi<any>();
  const navigate = useNavigate();

  const fetchProfileData = async () => {
    try {
      setIsLoading(true);
      const response = await axiosInstance.get<{
        data: ProfileData;
      }>(`${API_ENDPOINTS.PROFILE}`);
      setInitialData(response.data.data);
    } catch (err) {
      console.error("Error fetching profile data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  const formik = useFormik({
    initialValues: {
      full_name: "",
      address: "",
    },
    validationSchema,
    onSubmit: async (values) => {
      const payload = {
        full_name: values?.full_name,
        address: values?.address,
      };
      await callApi("post", `${API_ENDPOINTS.PROFILE}/update`, payload);
      toast.success("پروفایل شما با موفقیت ویرایش شد.");
    },
    enableReinitialize: true,
  });

  useEffect(() => {
    if (initialData) {
      formik.setValues(initialData);
    }
  }, [initialData]);

  return (
    <MainLayout
      icon={
        <div className="rotate-180" onClick={() => navigate(-1)}>
          <ArrorLeft color="#1c1c1c" />
        </div>
      }
      title="ویرایش پروفایل"
    >
      {isLoading ? (
        <div className="flex items-center justify-center h-40">
          <Loader caption="درحال دریافت اطلاعات" />
        </div>
      ) : (
        <form
          onSubmit={formik.handleSubmit}
          className="p-4 space-y-6 container mx-auto"
        >
          <div className="space-y-6 mt-5">
            <div className="relative">
              <input
                id="full_name"
                name="full_name"
                type="text"
                className={`w-full p-3 px-4 border rounded-lg focus:border-blue-500 outline-none  ${
                  formik.touched.full_name && formik.errors.full_name
                    ? "border-red-500"
                    : "border-gray-500"
                }`}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.full_name}
                placeholder=" "
              />
              <label
                htmlFor="full_name"
                className="absolute right-2 -top-3 bg-white rounded-lg px-2 text-gray-500 transition-all"
              >
                نام
              </label>
              {formik.touched.full_name && formik.errors.full_name && (
                <div className="text-red-500 text-sm mt-1 pr-4">
                  {formik.errors.full_name}
                </div>
              )}
            </div>

            <div className="relative">
              <input
                id="address"
                name="address"
                type="text"
                className={`w-full p-3 px-4 border rounded-lg focus:border-blue-500 outline-none  ${
                  formik.touched.address && formik.errors.address
                    ? "border-red-500"
                    : "border-gray-500"
                }`}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.address}
                placeholder=" "
              />
              <label
                htmlFor="address"
                className="absolute right-2 -top-3 bg-white rounded-lg px-2 text-gray-500 transition-all"
              >
                آدرس
              </label>
              {formik.touched.address && formik.errors.address && (
                <div className="text-red-500 text-sm mt-1 pr-4">
                  {formik.errors.address}
                </div>
              )}
            </div>
          </div>

          <div className="fixed bottom-24 left-0 right-0 px-4 container mx-auto">
            <button
              type="submit"
              className="w-full bg-[#051061] text-white py-3 px-6 rounded-lg font-medium hover:bg-[#051a61] transition-colors"
            >
              ثبت تغییرات
            </button>
          </div>
        </form>
      )}
    </MainLayout>
  );
}

export default ProfileEditPage;
