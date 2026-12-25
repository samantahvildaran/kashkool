/* eslint-disable @typescript-eslint/no-explicit-any */
import Layout from "../../components/shared/Layout";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import CustomInput from "../../components/ui/elements/CustomInput";
import useApi from "../../hooks/useApi";
import { useEffect } from "react";
import { useNavigate } from "react-router";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";

const SmsSchema = Yup.object().shape({
  username: Yup.string().required("نام کاربری الزامی است"),
  api_key: Yup.string().required("API Key الزامی است"),
  provider: Yup.string().required("سرویس دهنده الزامی است"),
  password: Yup.string().required("رمز عبور الزامی است"),
});

function SmsSystem() {
  const { callApi, isLoading, data } = useApi<any>();
  const navigate = useNavigate();

  const initialValues = {
    username: "",
    api_key: "",
    provider: "",
    password: "",
  };

  const handleSubmit = async (values: any, { setSubmitting }: any) => {
    try {
      await callApi("post", API_ENDPOINTS.SMS_SETTINGS, values);
      setSubmitting(false);
    } catch (err) {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (data) {
      toast.success("تنظیمات پیامک با موفقیت ثبت شد.");
      navigate("/settings");
    }
  }, [data, navigate]);

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">سامانه پیام کوتاه</h1>
      <p className="text-gray-500 mb-6">
        در اینجا می‌توانید پیام کوتاه خود را ارسال کنید
      </p>
      <div className="md:px-20">
        <div className="mx-auto bg-white p-6 rounded-lg shadow-md">
          <h1 className="text-xl font-bold mb-8">اطلاعات پیام کوتاه</h1>
          <Formik
            initialValues={initialValues}
            validationSchema={SmsSchema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting, errors, touched }) => (
              <Form>
                <div className="grid grid-cols-12 gap-4 mb-5">
                  <div className="md:col-span-6 col-span-12">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      سرویس دهنده
                    </label>
                    <CustomInput
                      name="provider"
                      placeholder="نام سرویس دهنده پیامک"
                      className="w-full"
                    />
                    {touched.provider && errors.provider && (
                      <div className="mt-1 text-sm text-red-600">
                        {errors.provider}
                      </div>
                    )}
                  </div>
                  <div className="md:col-span-6 col-span-12">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      نام کاربری
                    </label>
                    <CustomInput
                      name="username"
                      placeholder="نام کاربری سامانه پیامک"
                      className="w-full"
                    />
                    {touched.username && errors.username && (
                      <div className="mt-1 text-sm text-red-600">
                        {errors.username}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-12 gap-4 mb-5">
                  <div className="md:col-span-6 col-span-12">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      رمز عبور
                    </label>
                    <CustomInput
                      name="password"
                      type="password"
                      placeholder="رمز عبور سامانه پیامک"
                      className="w-full"
                    />
                    {touched.password && errors.password && (
                      <div className="mt-1 text-sm text-red-600">
                        {errors.password}
                      </div>
                    )}
                  </div>
                  <div className="md:col-span-6 col-span-12">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      API Key
                    </label>
                    <CustomInput
                      name="api_key"
                      placeholder="کلید API سامانه پیامک"
                      className="w-full"
                    />
                    {touched.api_key && errors.api_key && (
                      <div className="mt-1 text-sm text-red-600">
                        {errors.api_key}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || isLoading}
                  className="bg-[#a27a25] text-white py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50  gold-btn"
                >
                  {isSubmitting || isLoading ? "در حال ثبت..." : "ثبت"}
                </button>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </Layout>
  );
}

export default SmsSystem;
