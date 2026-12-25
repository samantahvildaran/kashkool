import Layout from "../../components/shared/Layout";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import CustomInput from "../../components/ui/elements/CustomInput";
import ToggleSwitch from "../../components/ui/elements/ToggleSwitch";
import useApi from "../../hooks/useApi";
import { useEffect } from "react";
import { useNavigate } from "react-router";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import {
  formatNumberWithCommas,
  parseToNumber,
} from "../../utils/formatNumber";
import PriceInput from "../../components/ui/elements/PriceInput";

const CustomerSchema = Yup.object().shape({
  mobile: Yup.string()
    .required("شماره تماس الزامی است")
    .matches(/^09[0-9]{9}$/, "شماره تماس معتبر نیست"),
  full_name: Yup.string()
    .required("نام و نام خانوادگی الزامی است")
    .min(3, "نام باید حداقل 3 کاراکتر باشد"),
  address: Yup.string().required("آدرس الزامی است"),
  activated_at: Yup.boolean().default(true),
  maximum_price: Yup.string(),
});

function CreateRepresentative() {
  const { callApi, isLoading, data } = useApi<any>();
  const navigate = useNavigate();

  const initialValues = {
    mobile: "",
    full_name: "",
    address: "",
    activated_at: true,
    maximum_price: "",
  };

  const handleSubmit = async (values: any, { setSubmitting }: any) => {
    try {
      const maxPriceValue = parseToNumber(values.maximum_price);

      const payload = {
        ...values,
        activated_at: values.activated_at.toString(),
        maximum_price: maxPriceValue > 0 ? maxPriceValue.toString() : null,
      };
      await callApi("post", API_ENDPOINTS.REPRESENTATIVE, payload);
      setSubmitting(false);
    } catch (err) {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (data) {
      toast.success("نماینده با موفقیت ثبت شد.");
      navigate("/customers-representative");
    }
  }, [data, navigate]);

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">اضافه کردن نماینده</h1>
      <p className="text-gray-500 mb-6">
        نماینده‌هایی که در فروشگاه شما فعال هستند در اینجا ثبت می‌شوند
      </p>
      <div className="md:px-20">
        <div className="mx-auto bg-white p-6 rounded-lg shadow-md">
          <h1 className="text-xl font-bold mb-8">اطلاعات نماینده</h1>
          <Formik
            initialValues={initialValues}
            validationSchema={CustomerSchema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting, values, errors, touched, setFieldValue }) => (
              <Form>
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

                <div className="mb-5">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    آدرس
                  </label>
                  <CustomInput
                    name="address"
                    placeholder="شهر - خیابان - کوچه - پلاک"
                    className="w-full"
                  />
                  {touched.address && errors.address && (
                    <div className="mt-1 text-sm text-red-600">
                      {errors.address}
                    </div>
                  )}
                </div>

                <div className="mb-5">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    سقف خرید دستی (ریال)
                  </label>
                  <PriceInput
                    name="maximum_price"
                    className="w-full"
                    placeholder="سقف خرید - می‌توانید خالی بگذارید یا صفر وارد کنید"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    می‌توانید این فیلد را خالی بگذارید یا صفر وارد کنید (مبلغ به
                    ریال وارد شود)
                  </p>
                  {touched.maximum_price && errors.maximum_price && (
                    <div className="mt-1 text-sm text-red-600">
                      {errors.maximum_price}
                    </div>
                  )}
                </div>

                <div className="flex items-center mb-8">
                  <ToggleSwitch
                    checked={values.activated_at}
                    onChange={() =>
                      setFieldValue("activated_at", !values.activated_at)
                    }
                    label={`وضعیت: ${values.activated_at ? "فعال" : "غیرفعال"}`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || isLoading}
                  className="bg-[#a27a25] text-white py-2 px-4 rounded-md gold-btn"
                >
                  {isSubmitting || isLoading ? "در حال ثبت..." : "ثبت نماینده"}
                </button>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </Layout>
  );
}

export default CreateRepresentative;
