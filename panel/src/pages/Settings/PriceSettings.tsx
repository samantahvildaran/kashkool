/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import Layout from "../../components/shared/Layout";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import CustomInput from "../../components/ui/elements/CustomInput";
import ToggleSwitch from "../../components/ui/elements/ToggleSwitch";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import useApi from "../../hooks/useApi";
import axiosInstance from "../../services/api/axiosConfig";

interface TriangleSettings {
  is_spot_price_api: boolean;
  is_spot_price_panel_api: boolean;
  spot_price_api: string;
  mithqal: number | string;
}

const TriangleSettingsSchema = Yup.object().shape({
  spot_price_api: Yup.string()
    .url("آدرس API معتبر نیست")
    .required("آدرس API الزامی است"),
  mithqal: Yup.number()
    .min(0, "مقدار مثقال نمی‌تواند منفی باشد")
    .required("مقدار مثقال الزامی است"),
});

function PriceSettings() {
  const { callApi, isLoading } = useApi<any>();
  const [initialValues, setInitialValues] = useState<TriangleSettings>({
    is_spot_price_api: false,
    is_spot_price_panel_api: false,
    spot_price_api: "",
    mithqal: 0,
  });

  const fetchSettings = async () => {
    const response = await axiosInstance.get<{ data: TriangleSettings }>(
      `${API_ENDPOINTS.SPOT_PRICE_SETTINGS}/show`
    );
    const settingsData = response.data.data;
    let formattedMithqal;
    if (typeof settingsData.mithqal == "string") {
      formattedMithqal = settingsData.mithqal.endsWith(".000")
        ? settingsData.mithqal.split(".")[0]
        : settingsData.mithqal;
    }
    setInitialValues({
      is_spot_price_api: settingsData.is_spot_price_api || false,
      is_spot_price_panel_api: settingsData.is_spot_price_panel_api || false,
      spot_price_api: settingsData.spot_price_api || "",
      mithqal: formattedMithqal || 0,
    });

  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSubmit = async (
    values: TriangleSettings,
    { setSubmitting }: any
  ) => {
    try {
      await callApi("post", API_ENDPOINTS.SPOT_PRICE_SETTINGS, values);

      toast.success("تنظیمات مظنه با موفقیت ذخیره شد.");
      fetchSettings();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-4">اعمال تنظیمات مظنه‌ها</h1>
      <p className="text-gray-600 mb-6">
        در اینجا می‌توانید تنظیمات مظنه‌ها حساب خود را اعمال کنید
      </p>
      <div className="p-6 bg-white rounded-lg shadow">
        <Formik
          initialValues={initialValues}
          validationSchema={TriangleSettingsSchema}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {({ isSubmitting, values, errors, touched, setFieldValue }) => (
            <Form className="space-y-6">
              <div className=" pb-6">
                <h2 className="text-lg font-medium mb-4">API تنظیمات</h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      آدرس لینک برنامه
                    </label>
                    <CustomInput
                      name="spot_price_api"
                      placeholder="آدرس لینک برنامه"
                      className="w-full"
                    />
                    {touched.spot_price_api && errors.spot_price_api && (
                      <div className="mt-1 text-sm text-red-600">
                        {errors.spot_price_api}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
                    <div className="flex items-center">
                      <ToggleSwitch
                        checked={values.is_spot_price_api}
                        onChange={() =>
                          setFieldValue(
                            "is_spot_price_api",
                            !values.is_spot_price_api
                          )
                        }
                        label={`API مظنه آنلاین فعال باشد؟ ${values.is_spot_price_api ? "بله" : "خیر"
                          }`}
                      />
                    </div>

                    <div className="flex items-center">
                      <ToggleSwitch
                        checked={values.is_spot_price_panel_api}
                        onChange={() =>
                          setFieldValue(
                            "is_spot_price_panel_api",
                            !values.is_spot_price_panel_api
                          )
                        }
                        label={`API مظنه برای پنل فعال باشد؟ ${values.is_spot_price_panel_api ? "بله" : "خیر"
                          }`}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className=" pb-6">
                <h2 className="text-lg font-medium mb-4">تنظیمات مثقال</h2>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    مقدار مثقال
                  </label>
                  <CustomInput
                    name="mithqal"
                    type="number"
                    placeholder="1234"
                    className="w-full"
                  />
                  {touched.mithqal && errors.mithqal && (
                    <div className="mt-1 text-sm text-red-600">
                      {errors.mithqal}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting || isLoading}
                  className="bg-blue-500 text-white py-2 px-6 rounded-md hover:bg-blue-600 disabled:opacity-50"
                >
                  اعمال تغییرات
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </Layout>
  );
}

export default PriceSettings;
