/* eslint-disable @typescript-eslint/no-explicit-any */
import Layout from "../../components/shared/Layout";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import CustomInput from "../../components/ui/elements/CustomInput";
import ToggleSwitch from "../../components/ui/elements/ToggleSwitch";
import useApi from "../../hooks/useApi";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import Modal from "../../components/ui/elements/Modal";

const SellerSchema = Yup.object().shape({
  username: Yup.string()
    .required("نام کاربری الزامی است")
    .min(3, "نام کاربری باید حداقل 3 کاراکتر باشد"),
  password: Yup.string()
    .required("رمز عبور الزامی است")
    .min(6, "رمز عبور باید حداقل 6 کاراکتر باشد"),
  mobile: Yup.string()
    .required("شماره تماس الزامی است")
    .matches(/^09[0-9]{9}$/, "شماره تماس معتبر نیست"),
  full_name: Yup.string()
    .required("نام و نام خانوادگی الزامی است")
    .min(3, "نام باید حداقل 3 کاراکتر باشد"),
  activated_at: Yup.boolean().default(true),
});

function CreateSeller() {
  const { callApi, isLoading, data } = useApi<any>();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const initialValues = {
    username: "",
    password: "",
    mobile: "",
    full_name: "",
    activated_at: true,
  };

  const handleSubmit = async (values: any, { setSubmitting }: any) => {
    try {
      const payload = {
        ...values,
        activated_at: values.activated_at.toString(),
        role: "seller",
      };
      await callApi("post", API_ENDPOINTS.USERS, payload);
      setSubmitting(false);
    } catch (err) {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (data) {
      toast.success("فروشنده با موفقیت ثبت شد.");
      // setShowModal(true);
      navigate("/users");
    }
  }, [data, navigate]);

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">اضافه کردن فروشنده</h1>
      <p className="text-gray-500 mb-6">
        فروشنده‌هایی که در فروشگاه شما فعال هستند در اینجا ثبت می‌شوند
      </p>
      <div className="md:px-20">
        <div className="mx-auto bg-white p-6 rounded-lg shadow-md">
          <h1 className="text-xl font-bold mb-8">اطلاعات فروشنده</h1>
          <Formik
            initialValues={initialValues}
            validationSchema={SellerSchema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting, values, errors, touched, setFieldValue }) => (
              <Form>
                <div className="grid grid-cols-12 gap-4 mb-5">
                  <div className="md:col-span-4 col-span-12">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      نام کاربری
                    </label>
                    <CustomInput
                      name="username"
                      placeholder="نام کاربری"
                      className="w-full"
                    />
                    {touched.username && errors.username && (
                      <div className="mt-1 text-sm text-red-600">
                        {errors.username}
                      </div>
                    )}
                  </div>
                  <div className="md:col-span-4 col-span-12">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      رمز عبور
                    </label>
                    <CustomInput
                      name="password"
                      type="password"
                      placeholder="رمز عبور"
                      className="w-full"
                    />
                    {touched.password && errors.password && (
                      <div className="mt-1 text-sm text-red-600">
                        {errors.password}
                      </div>
                    )}
                  </div>
                  <div className="md:col-span-4 col-span-12">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      شماره تماس
                    </label>
                    <CustomInput
                      maxLength={11}
                      name="mobile"
                      type="tel"
                      placeholder="09xxxxxxxxx"
                      className="w-full"
                      dir="ltr"
                    />
                    {touched.mobile && errors.mobile && (
                      <div className="mt-1 text-sm text-red-600">
                        {errors.mobile}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-12 gap-4 mb-5">
                  <div className="md:col-span-8 col-span-12">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      نام و نام خانوادگی
                    </label>
                    <CustomInput
                      name="full_name"
                      placeholder="نام کامل"
                      className="w-full"
                    />
                    {touched.full_name && errors.full_name && (
                      <div className="mt-1 text-sm text-red-600">
                        {errors.full_name}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center mb-8">
                  <ToggleSwitch
                    checked={values.activated_at}
                    onChange={() =>
                      setFieldValue("activated_at", !values.activated_at)
                    }
                    label={`وضعیت:  ${
                      values.activated_at ? "فعال" : "غیرفعال"
                    }`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || isLoading}
                  className="bg-[#a27a25] text-white py-2 px-4 rounded-md gold-btn"
                >
                  {isSubmitting || isLoading ? "در حال ثبت..." : "ثبت فروشنده"}
                </button>
              </Form>
            )}
          </Formik>
        </div>
      </div>
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        width="600px"
      >
        <div className="p-6">
          <h2 className="text-xl font-bold mb-4">
            فروشنده ای که اضافه کرده اید هیچ دسترسی ندارد. آیا میخواید دسترسی
            اضافه کنید ؟
          </h2>

          <div className="space-y-4">
            <div className="flex justify-end space-x-2 mt-6">
              <button
                onClick={() => {
                  setShowModal(false);
                  navigate("/users");
                }}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                بعدا
              </button>
              <button
                onClick={() =>
                  navigate("/access-control/assign-routes-to-role/create")
                }
                className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
              >
                افزودن دسترسی
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}

export default CreateSeller;
