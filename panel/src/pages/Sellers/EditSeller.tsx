/* eslint-disable @typescript-eslint/no-explicit-any */
import Layout from "../../components/shared/Layout";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import CustomInput from "../../components/ui/elements/CustomInput";
import ToggleSwitch from "../../components/ui/elements/ToggleSwitch";
import useApi from "../../hooks/useApi";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import axiosInstance from "../../services/api/axiosConfig";
import Loading from "../../components/ui/elements/Loading";
import { useBackPage } from "../../hooks/useBackPage";

const SellerSchema = Yup.object().shape({
  username: Yup.string()
    .required("نام کاربری الزامی است")
    .min(3, "نام کاربری باید حداقل 3 کاراکتر باشد"),
  password: Yup.string().min(6, "رمز عبور باید حداقل 6 کاراکتر باشد"),
  mobile: Yup.string()
    .required("شماره تماس الزامی است")
    .matches(/^09[0-9]{9}$/, "شماره تماس معتبر نیست"),
  full_name: Yup.string()
    .required("نام و نام خانوادگی الزامی است")
    .min(3, "نام باید حداقل 3 کاراکتر باشد"),
  activated_at: Yup.boolean().default(true),
});

function EditSeller() {
  const backPage = useBackPage();
  const { id } = useParams();
  const { callApi, isLoading, data } = useApi<any>();
  const navigate = useNavigate();
  const [initialValues, setInitialValues] = useState({
    username: "",
    password: "",
    mobile: "",
    full_name: "",
    activated_at: true,
  });

  const fetchSeller = async () => {
    const response = await axiosInstance.get(
      `${API_ENDPOINTS.USERS}/show?user_id=${id}`
    );
    const sellerData = response.data?.data[0];
    setInitialValues({
      username: sellerData.username,
      password: "",
      mobile: sellerData.mobile,
      full_name: sellerData.full_name,
      activated_at: sellerData.activated_at ? true : false,
    });
  };

  useEffect(() => {
    if (id) {
      fetchSeller();
    }
  }, [id]);

  const handleSubmit = async (values: any, { setSubmitting }: any) => {
    try {
      const payload = {
        ...values,
        activated_at: values.activated_at,
        ...(values.password === "" && { password: undefined }),
      };
      await callApi("put", `${API_ENDPOINTS.USERS}?user_id=${id}`, payload);
      setSubmitting(false);
    } catch (err) {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (data) {
      toast.success("فروشنده با موفقیت ویرایش شد.");
      navigate(`/users?page=${backPage}`);
    }
  }, [data, navigate]);

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">ویرایش فروشنده</h1>
      <p className="text-gray-500 mb-6">
        ویرایش اطلاعات فروشنده‌های فعال در فروشگاه شما
      </p>
      <div className="md:px-20">
        <div className="mx-auto bg-white p-6 rounded-lg shadow-md">
          <h1 className="text-xl font-bold mb-8">اطلاعات فروشنده</h1>
          {initialValues.username ? (
            <Formik
              initialValues={initialValues}
              validationSchema={SellerSchema}
              onSubmit={handleSubmit}
              enableReinitialize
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
                        رمز عبور (برای تغییر وارد کنید)
                      </label>
                      <CustomInput
                        name="password"
                        type="password"
                        placeholder="رمز عبور جدید"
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
                        name="mobile"
                        type="tel"
                        maxLength={11}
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
                    {isSubmitting || isLoading
                      ? "در حال ذخیره..."
                      : "ذخیره تغییرات"}
                  </button>
                </Form>
              )}
            </Formik>
          ) : (
            <div className="flex justify-center items-center h-64">
              <Loading />
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default EditSeller;
