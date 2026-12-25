/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import CustomInput from "../../components/ui/elements/CustomInput";
import CustomTextarea from "../../components/ui/elements/CustomTextarea";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import useApi from "../../hooks/useApi";
import axiosInstance from "../../services/api/axiosConfig";
import { InvoiceSettings } from "../../services/dto/invoiceSettings.dto";

const InvoiceSettingsSchema = Yup.object().shape({
  minimum_product_count: Yup.number()
    .min(0, "حداقل تعداد محصول نمی‌تواند منفی باشد")
    .required("فیلد حداقل تعداد محصول الزامی است"),
  tax: Yup.number()
    .min(0, "مالیات نمی‌تواند منفی باشد")
    .max(100, "مالیات نمی‌تواند بیشتر از ۱۰۰ باشد")
    .required("فیلد مالیات الزامی است"),
  terms_and_conditions: Yup.string()
    .required("متن قوانین و شرایط الزامی است"),
  factor_name: Yup.string()
    .required("نام فاکتور الزامی است"),
  factor_text: Yup.string()
    .required("توضیحات پایین فاکتور الزامی است"),
  factor_address: Yup.string()
    .required("آدرس پایین فاکتور الزامی است"),
  factor_app_link: Yup.string()
    .url("لطفا یک لینک معتبر وارد کنید")
    .required("لینک اپلیکیشن الزامی است"),
  factor_mobile_number: Yup.string()
    .matches(/^09\d{9}$/, "شماره تلفن باید یک شماره همراه معتبر ایران باشد")
    .required("شماره تلفن پایین فاکتور الزامی است"),

});


function InvoiceSettingsPage() {
  const { callApi, isLoading } = useApi<any>();
  const [initialValues, setInitialValues] = useState<InvoiceSettings>({
    minimum_product_count: 0,
    tax: 0,
    terms_and_conditions: "",
    factor_name: "",
    factor_logo_link: "",
    factor_text: "",
    factor_address: "",
    factor_app_link: "",
    factor_mobile_number: "",
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>("");

  const fetchSettings = async () => {
    const response = await axiosInstance.get<{ data: InvoiceSettings }>(
      `${API_ENDPOINTS.INVOICE_SETTINGS}`
    );
    const settingsData = response.data.data;

    setInitialValues({
      factor_text: settingsData.factor_text || "",
      factor_address: settingsData.factor_address || "",
      factor_app_link: settingsData.factor_app_link || "",
      factor_mobile_number: settingsData.factor_mobile_number || "",
      minimum_product_count: settingsData.minimum_product_count || 0,
      tax: settingsData.tax || 0,
      terms_and_conditions: settingsData.terms_and_conditions || "",
      factor_name: settingsData.factor_name || "",
      factor_logo_link: settingsData.factor_logo_link || "",
    });

    if (settingsData.factor_logo_link) {
      setLogoPreview(settingsData.factor_logo_link);
    }

  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // برای جلوگیری از نشت حافظه لینک تصویر
  useEffect(() => {
    if (!logoFile) return;

    const objectUrl = URL.createObjectURL(logoFile);
    setLogoPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [logoFile]);

  const handleSubmit = async (
    values: InvoiceSettings,
    { setSubmitting }: any
  ) => {
    try {
      const formData = new FormData();

      Object.entries(values).forEach(([key, value]) => {
        if (key !== "factor_logo" && value !== null && value !== undefined) {
          formData.append(key, String(value));
        }
      });

      if (logoFile) {
        formData.append("factor_logo", logoFile);
      }

      const response = await callApi(
        "post",
        API_ENDPOINTS.INVOICE_SETTINGS_UPDATE,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response) {
        toast.success("تنظیمات فاکتور با موفقیت ذخیره شد.");
        fetchSettings();
        setLogoFile(null);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLogoFile(e.target.files[0]);
    }
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-4">تنظیمات فاکتور</h1>
      <p className="text-gray-600 mb-6">
        در اینجا می‌توانید تنظیمات مربوط به فاکتورها را مدیریت کنید
      </p>
      <div className="p-6 bg-white rounded-lg shadow">
        <Formik
          initialValues={initialValues}
          validationSchema={InvoiceSettingsSchema}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {({ isSubmitting, errors, touched }) => (
            <Form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    حداقل تعداد محصول
                  </label>
                  <CustomInput
                    name="minimum_product_count"
                    type="number"
                    placeholder="0"
                    className="w-full"
                  />
                  {touched.minimum_product_count &&
                    errors.minimum_product_count && (
                      <div className="mt-1 text-sm text-red-600">
                        {errors.minimum_product_count}
                      </div>
                    )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    مالیات (٪)
                  </label>
                  <CustomInput
                    name="tax"
                    type="number"
                    placeholder="8.5"
                    step="0.1"
                    className="w-full"
                  />
                  {touched.tax && errors.tax && (
                    <div className="mt-1 text-sm text-red-600">{errors.tax}</div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  متن قوانین و شرایط
                </label>
                <CustomTextarea
                  name="terms_and_conditions"
                  placeholder="متن قوانین و شرایط"
                  className="w-full min-h-32"
                />
                {touched.terms_and_conditions &&
                  errors.terms_and_conditions && (
                    <div className="mt-1 text-sm text-red-600">
                      {errors.terms_and_conditions}
                    </div>
                  )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  توضیحات پایین فاکتور
                </label>
                <CustomTextarea
                  name="factor_text"
                  placeholder="توضیحات پایین فاکتور"
                  className="w-full min-h-32"
                />
                {touched.factor_text && errors.factor_text && (
                  <div className="mt-1 text-sm text-red-600">{errors.factor_text}</div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    نام فاکتور
                  </label>
                  <CustomInput
                    name="factor_name"
                    placeholder="Invoice"
                    className="w-full"
                  />
                  {touched.factor_name && errors.factor_name && (
                    <div className="mt-1 text-sm text-red-600">
                      {errors.factor_name}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    لینک اپلیکیشن
                  </label>
                  <CustomInput
                    name="factor_app_link"
                    placeholder="https://kashkolgold.com"
                    className="w-full"
                  />
                  {touched.factor_app_link && errors.factor_app_link && (
                    <div className="mt-1 text-sm text-red-600">
                      {errors.factor_app_link}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    آدرس پایین فاکتور
                  </label>
                  <CustomInput
                    name="factor_address"
                    placeholder="آدرس"
                    className="w-full"
                  />
                  {touched.factor_address && errors.factor_address && (
                    <div className="mt-1 text-sm text-red-600">{errors.factor_address}</div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    شماره تلفن پایین فاکتور
                  </label>
                  <CustomInput
                    name="factor_mobile_number"
                    placeholder="0912*******"
                    className="w-full"
                  />
                  {touched.factor_mobile_number && errors.factor_mobile_number && (
                    <div className="mt-1 text-sm text-red-600">
                      {errors.factor_mobile_number}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  لوگوی فاکتور
                </label>
                <input
                  type="file"
                  onChange={handleFileChange}
                  accept="image/*"
                  className="block w-full text-sm text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-md file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-blue-700
                    hover:file:bg-blue-100"
                />
                {logoPreview ? (
                  <img
                    className="w-32 h-32 mt-2 object-contain rounded-md"
                    src={logoPreview}
                    alt={logoFile ? "لوگوی جدید" : "لوگوی فعلی"}
                  />
                ) : null}
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting || isLoading}
                  className="bg-blue-500 text-white py-2 px-6 rounded-md hover:bg-blue-600 disabled:opacity-50"
                >
                  {isSubmitting || isLoading ? "در حال ذخیره..." : "ذخیره تغییرات"}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </Layout>
  );
}

export default InvoiceSettingsPage;
