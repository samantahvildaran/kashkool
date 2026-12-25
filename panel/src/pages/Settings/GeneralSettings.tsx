// @ts-nocheck
import { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import CustomInput from "../../components/ui/elements/CustomInput";
import CustomTextarea from "../../components/ui/elements/CustomTextarea";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import useApi from "../../hooks/useApi";
import { GeneralSettings } from "../../utils/types/common.types";
import { TrashIcon } from "../../components/ui/icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus } from "@fortawesome/free-solid-svg-icons";
import ToggleSwitch from "../../components/ui/elements/ToggleSwitch";
import {
  formatNumberWithCommas,
  parseToNumber,
} from "../../utils/formatNumber";
import PriceInput from "../../components/ui/elements/PriceInput";

const BankSchema = Yup.object().shape({
  name: Yup.string().required("نام بانک الزامی است"),
  account_number: Yup.string().required("شماره حساب الزامی است"),
  card_number: Yup.string().required("شماره کارت الزامی است"),
});

const GeneralSettingsSchema = Yup.object().shape({
  panel_name: Yup.string(),
  address: Yup.string(),
  email: Yup.string().email("ایمیل معتبر نیست"),
  phone_number: Yup.string(),
  mobile_number: Yup.string(),
  post_code: Yup.string(),
  maximum_price: Yup.string().nullable(),
  banks: Yup.array().of(BankSchema),
});

function GeneralSettingsPage() {
  const { callApi, isLoading } = useApi<GeneralSettings>();
  const [initialValues, setInitialValues] = useState<GeneralSettings>({
    address: "",
    panel_name: "",
    logo: "",
    logo_link: "",
    app_link_one: "",
    app_link_two: "",
    app_link_three: "",
    email: "",
    phone_number: "",
    mobile_number: "",
    post_code: "",
    latitude: "",
    longitude: "",
    meta_content: "",
    enemad_script: "",
    terms_and_conditions: "",
    banks: [],
    quantity_step: 1,
    close_sell_for_all_products: 0,
    maximum_price: "",
    close_buy_gold_melted: 0,
    close_sell_gold_melted: 0,
    close_buy_silver_melted: 0,
    close_sell_silver_melted: 0,
    close_buy_bank_coin: 0,
    close_sell_bank_coin: 0,
    close_all_product_buy: 0,
    close_silver_bar_buy: 0,
    close_silver_bar_sell: 0,
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const fetchSettings = async () => {
    try {
      const response: any = await callApi(
        "get",
        `${API_ENDPOINTS.GENERAL_SETTING}/show`
      );
      const settingsData = response?.data;

      if (settingsData) {
        const { panel_name, logo_link } = settingsData;
        const essentialSettings = { panel_name, logo_link };
        localStorage.setItem("app_settings", JSON.stringify(essentialSettings));

        document.title = panel_name || "مدیریت فروش طلای کشکول";
        const favicon = document.querySelector("link[rel='icon']");
        if (favicon) {
          favicon.setAttribute("href", logo_link || "/favicon.ico");
        }

        const maxPrice = settingsData.maximum_price
          ? parseToNumber(settingsData.maximum_price)
          : 0;
        setInitialValues({
          panel_name: settingsData.panel_name || "",
          address: settingsData.address || "",
          logo: settingsData.logo || "",
          logo_link: settingsData.logo_link || "",
          app_link_one: settingsData.app_link_one || "",
          app_link_two: settingsData.app_link_two || "",
          app_link_three: settingsData.app_link_three || "",
          email: settingsData.email || "",
          phone_number: settingsData.phone_number || "",
          mobile_number: settingsData.mobile_number || "",
          post_code: settingsData.post_code || "",
          latitude: settingsData.latitude || "",
          longitude: settingsData.longitude || "",
          meta_content: settingsData.meta_content || "",
          enemad_script: settingsData.enemad_script || "",
          terms_and_conditions: settingsData.terms_and_conditions || "",
          banks: settingsData.banks || [],
          quantity_step: settingsData.quantity_step || 1,
          close_sell_for_all_products:
            settingsData.close_sell_for_all_products || 0,
          maximum_price: maxPrice > 0 ? formatNumberWithCommas(maxPrice) : "",
          close_buy_gold_melted: settingsData.close_buy_gold_melted || 0,
          close_sell_gold_melted: settingsData.close_sell_gold_melted || 0,
          close_buy_silver_melted: settingsData.close_buy_silver_melted || 0,
          close_sell_silver_melted: settingsData.close_sell_silver_melted || 0,
          close_buy_bank_coin: settingsData.close_buy_bank_coin || 0,
          close_sell_bank_coin: settingsData.close_sell_bank_coin || 0,
          close_all_product_buy: settingsData.close_all_product_buy || 0,
          close_silver_bar_buy: settingsData.close_silver_bar_buy || 0,
          close_silver_bar_sell: settingsData.close_silver_bar_sell || 0,
        });
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleAddBank = (
    values: GeneralSettings,
    setFieldValue: (field: string, value: any) => void
  ) => {
    const newBank = {
      name: "",
      account_number: "",
      card_number: "",
    };
    if (!values.banks) return;
    setFieldValue("banks", [...values.banks, newBank]);
  };

  const handleRemoveBank = (
    index: number,
    values: GeneralSettings,
    setFieldValue: (field: string, value: any) => void
  ) => {
    if (!values.banks) return;
    const newBanks = [...values.banks];
    newBanks.splice(index, 1);
    setFieldValue("banks", newBanks);
  };

  const handleSubmit = async (
    values: GeneralSettings,
    { setSubmitting }: { setSubmitting: (isSubmitting: boolean) => void }
  ) => {
    try {
      const formData = new FormData();

      formData.append(
        "close_sell_for_all_products",
        values.close_sell_for_all_products.toString()
      );

      formData.append(
        "close_buy_gold_melted",
        values.close_buy_gold_melted.toString()
      );
      formData.append(
        "close_sell_gold_melted",
        values.close_sell_gold_melted.toString()
      );
      formData.append(
        "close_buy_silver_melted",
        values.close_buy_silver_melted.toString()
      );
      formData.append(
        "close_sell_silver_melted",
        values.close_sell_silver_melted.toString()
      );
      formData.append(
        "close_buy_bank_coin",
        values.close_buy_bank_coin.toString()
      );
      formData.append(
        "close_sell_bank_coin",
        values.close_sell_bank_coin.toString()
      );
      formData.append(
        "close_all_product_buy",
        values.close_all_product_buy.toString()
      );
      formData.append(
        "close_silver_bar_buy",
        values.close_silver_bar_buy.toString()
      );
      formData.append(
        "close_silver_bar_sell",
        values.close_silver_bar_sell.toString()
      );

      const maxPriceValue = parseToNumber(values.maximum_price);
      if (values.maximum_price && maxPriceValue > 0) {
        formData.append("maximum_price", maxPriceValue.toString());
      }

      values.banks?.forEach((bank, index) => {
        formData.append(`banks[${index}][name]`, bank.name);
        formData.append(`banks[${index}][account_number]`, bank.account_number);
        formData.append(`banks[${index}][card_number]`, bank.card_number);
        if (bank.id) {
          formData.append(`banks[${index}][id]`, bank.id.toString());
        }
      });

      Object.entries(values).forEach(([key, value]) => {
        if (
          key !== "logo" &&
          key !== "logo_link" &&
          key !== "banks" &&
          key !== "close_sell_for_all_products" &&
          key !== "close_buy_gold_melted" &&
          key !== "close_sell_gold_melted" &&
          key !== "close_buy_silver_melted" &&
          key !== "close_sell_silver_melted" &&
          key !== "close_buy_bank_coin" &&
          key !== "close_sell_bank_coin" &&
          key !== "maximum_price" &&
          key !== "close_all_product_buy" &&
          key !== "close_silver_bar_buy" &&
          key !== "close_silver_bar_sell" &&
          value !== null &&
          value !== undefined
        ) {
          formData.append(key, String(value));
        }
      });

      if (logoFile) {
        formData.append("logo", logoFile);
      }

      const response = await callApi(
        "post",
        API_ENDPOINTS.GENERAL_SETTING,
        formData,
        false,
        // @ts-ignore
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response) {
        toast.success("تنظیمات با موفقیت ذخیره شد.");
        fetchSettings();
      }
    } catch (error) {
      toast.error("خطا در ذخیره تنظیمات.");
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
      <h1 className="text-xl font-bold mb-4">اعمال تنظیمات عمومی</h1>
      <p className="text-gray-600 mb-6">
        در اینجا می‌توانید تنظیمات عمومی حساب خود را اعمال کنید
      </p>
      <div className="p-6 bg-white rounded-lg shadow">
        <Formik
          initialValues={initialValues}
          validationSchema={GeneralSettingsSchema}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {({ isSubmitting, errors, touched, values, setFieldValue }) => (
            <Form className="space-y-6">
              <div className="border-b pb-6">
                <h2 className="text-lg font-medium mb-4">اطلاعات تماس</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      نام پنل
                    </label>
                    <CustomInput
                      name="panel_name"
                      placeholder="نام پنل"
                      className="w-full"
                    />
                    {touched.panel_name && errors.panel_name && (
                      <div className="mt-1 text-sm text-red-600">
                        {errors.panel_name}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      آدرس
                    </label>
                    <CustomInput
                      name="address"
                      placeholder="آدرس"
                      className="w-full"
                    />
                    {touched.address && errors.address && (
                      <div className="mt-1 text-sm text-red-600">
                        {errors.address}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      ایمیل
                    </label>
                    <CustomInput
                      name="email"
                      type="email"
                      placeholder="ایمیل"
                      className="w-full"
                    />
                    {touched.email && errors.email && (
                      <div className="mt-1 text-sm text-red-600">
                        {errors.email}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      شماره تلفن
                    </label>
                    <CustomInput
                      name="phone_number"
                      placeholder="شماره تلفن"
                      className="w-full"
                    />
                    {touched.phone_number && errors.phone_number && (
                      <div className="mt-1 text-sm text-red-600">
                        {errors.phone_number}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      شماره موبایل
                    </label>
                    <CustomInput
                      name="mobile_number"
                      placeholder="شماره موبایل"
                      className="w-full"
                    />
                    {touched.mobile_number && errors.mobile_number && (
                      <div className="mt-1 text-sm text-red-600">
                        {errors.mobile_number}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      کد پستی
                    </label>
                    <CustomInput
                      name="post_code"
                      placeholder="کد پستی"
                      className="w-full"
                    />
                    {touched.post_code && errors.post_code && (
                      <div className="mt-1 text-sm text-red-600">
                        {errors.post_code}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      سقف خرید مشتری (ریال)
                    </label>
                    <PriceInput
                      name="maximum_price"
                      className="w-full"
                      placeholder="سقف خرید - می‌توانید خالی بگذارید یا صفر وارد کنید"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      می‌توانید این فیلد را خالی بگذارید یا صفر وارد کنید (مبلغ
                      به ریال وارد شود)
                    </p>
                    {touched?.maximum_price && errors?.maximum_price && (
                      <div className="mt-1 text-sm text-red-600">
                        {errors.maximum_price}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      لوگو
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
                    {initialValues.logo_link && !logoFile ? (
                      <img
                        className="w-32 h-32 mt-2 object-contain rounded-md"
                        src={initialValues.logo_link}
                        alt="لوگوی فعلی"
                      />
                    ) : logoFile ? (
                      <img
                        className="w-32 h-32 mt-2 object-contain rounded-md"
                        src={URL.createObjectURL(logoFile)}
                        alt="لوگوی جدید"
                      />
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="border-b pb-6">
                <h2 className="text-lg font-medium mb-4">
                  تنظیمات فروش و خرید
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-center">
                    <ToggleSwitch
                      checked={values.close_sell_for_all_products === 1}
                      onChange={() =>
                        setFieldValue(
                          "close_sell_for_all_products",
                          values.close_sell_for_all_products === 1 ? 0 : 1
                        )
                      }
                      label={`وضعیت خرید محصولات: ${
                        values.close_sell_for_all_products === 1
                          ? "بسته"
                          : "باز"
                      }`}
                    />
                  </div>

                  <div className="flex items-center">
                    <ToggleSwitch
                      checked={values.close_buy_gold_melted === 1}
                      onChange={() =>
                        setFieldValue(
                          "close_buy_gold_melted",
                          values.close_buy_gold_melted === 1 ? 0 : 1
                        )
                      }
                      label={`فروش طلای آبشده: ${
                        values.close_buy_gold_melted === 1 ? "بسته" : "باز"
                      }`}
                    />
                  </div>

                  <div className="flex items-center">
                    <ToggleSwitch
                      checked={values.close_sell_gold_melted === 1}
                      onChange={() =>
                        setFieldValue(
                          "close_sell_gold_melted",
                          values.close_sell_gold_melted === 1 ? 0 : 1
                        )
                      }
                      label={`خرید طلای آبشده: ${
                        values.close_sell_gold_melted === 1 ? "بسته" : "باز"
                      }`}
                    />
                  </div>

                  <div className="flex items-center">
                    <ToggleSwitch
                      checked={values.close_buy_silver_melted === 1}
                      onChange={() =>
                        setFieldValue(
                          "close_buy_silver_melted",
                          values.close_buy_silver_melted === 1 ? 0 : 1
                        )
                      }
                      label={`فروش نقره آبشده: ${
                        values.close_buy_silver_melted === 1 ? "بسته" : "باز"
                      }`}
                    />
                  </div>

                  <div className="flex items-center">
                    <ToggleSwitch
                      checked={values.close_sell_silver_melted === 1}
                      onChange={() =>
                        setFieldValue(
                          "close_sell_silver_melted",
                          values.close_sell_silver_melted === 1 ? 0 : 1
                        )
                      }
                      label={`خرید نقره آبشده: ${
                        values.close_sell_silver_melted === 1 ? "بسته" : "باز"
                      }`}
                    />
                  </div>

                  <div className="flex items-center">
                    <ToggleSwitch
                      checked={values.close_buy_bank_coin === 1}
                      onChange={() =>
                        setFieldValue(
                          "close_buy_bank_coin",
                          values.close_buy_bank_coin === 1 ? 0 : 1
                        )
                      }
                      label={`فروش سکه بانکی: ${
                        values.close_buy_bank_coin === 1 ? "بسته" : "باز"
                      }`}
                    />
                  </div>

                  <div className="flex items-center">
                    <ToggleSwitch
                      checked={values.close_sell_bank_coin === 1}
                      onChange={() =>
                        setFieldValue(
                          "close_sell_bank_coin",
                          values.close_sell_bank_coin === 1 ? 0 : 1
                        )
                      }
                      label={`خرید سکه بانکی: ${
                        values.close_sell_bank_coin === 1 ? "بسته" : "باز"
                      }`}
                    />
                  </div>

                  <div className="flex items-center">
                    <ToggleSwitch
                      checked={values.close_all_product_buy === 1}
                      onChange={() =>
                        setFieldValue(
                          "close_all_product_buy",
                          values.close_all_product_buy === 1 ? 0 : 1
                        )
                      }
                      label={`فروش تمام محصولات: ${
                        values.close_all_product_buy === 1 ? "بسته" : "باز"
                      }`}
                    />
                  </div>

                  <div className="flex items-center">
                    <ToggleSwitch
                      checked={values.close_silver_bar_buy === 1}
                      onChange={() =>
                        setFieldValue(
                          "close_silver_bar_buy",
                          values.close_silver_bar_buy === 1 ? 0 : 1
                        )
                      }
                      label={`فروش شمش نقره: ${
                        values.close_silver_bar_buy === 1 ? "بسته" : "باز"
                      }`}
                    />
                  </div>

                  <div className="flex items-center">
                    <ToggleSwitch
                      checked={values.close_silver_bar_sell === 1}
                      onChange={() =>
                        setFieldValue(
                          "close_silver_bar_sell",
                          values.close_silver_bar_sell === 1 ? 0 : 1
                        )
                      }
                      label={`خرید شمش نقره: ${
                        values.close_silver_bar_sell === 1 ? "بسته" : "باز"
                      }`}
                    />
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="block text-sm font-medium text-gray-700">
                      واحد افزایش تعداد:
                    </label>
                    <CustomInput
                      name="quantity_step"
                      type="number"
                      min="1"
                      step="1"
                      placeholder="واحد افزایش تعداد"
                      className="flex-1"
                    />
                  </div>
                </div>
              </div>

              <div className="border-b pb-6">
                <h2 className="text-lg font-medium mb-4">لینک‌های اپلیکیشن</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      لینک اپلیکیشن ۱
                    </label>
                    <CustomInput
                      name="app_link_one"
                      placeholder="https://app1.example.com"
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      لینک اپلیکیشن ۲
                    </label>
                    <CustomInput
                      name="app_link_two"
                      placeholder="https://app2.example.com"
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      لینک اپلیکیشن ۳
                    </label>
                    <CustomInput
                      name="app_link_three"
                      placeholder="https://app3.example.com"
                      className="w-full"
                    />
                  </div>
                </div>
              </div>

              <div className="border-b pb-6">
                <h2 className="text-lg font-medium mb-4">درباره ما</h2>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    محتوا درباره ما
                  </label>
                  <CustomTextarea
                    name="meta_content"
                    placeholder="محتوا درباره ما"
                    className="w-full min-h-32"
                  />
                </div>
              </div>

              <div className="border-b pb-6">
                <h2 className="text-lg font-medium mb-4">نماد اعتماد</h2>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    اسکریپت نماد اعتماد
                  </label>
                  <CustomTextarea
                    name="enemad_script"
                    placeholder="کد اسکریپت نماد اعتماد"
                    className="w-full min-h-32"
                  />
                </div>
              </div>

              <div className="border-b pb-6">
                <h2 className="text-lg font-medium mb-4">اطلاعات بانکی</h2>
                <div className="space-y-4">
                  {values.banks?.map((_, index) => (
                    <div key={index} className="border p-4 rounded-lg">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            نام بانک
                          </label>
                          <CustomInput
                            name={`banks[${index}].name`}
                            placeholder="نام بانک"
                            className="w-full"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            شماره حساب
                          </label>
                          <CustomInput
                            name={`banks[${index}].account_number`}
                            placeholder="شماره حساب"
                            className="w-full"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            شماره کارت
                          </label>
                          <CustomInput
                            name={`banks[${index}].card_number`}
                            placeholder="شماره کارت"
                            className="w-full"
                          />
                        </div>
                      </div>
                      <div className="mt-4 flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            handleRemoveBank(index, values, setFieldValue)
                          }
                          className="text-red-500 hover:text-red-700"
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => handleAddBank(values, setFieldValue)}
                    className="bg-green-500 text-white py-2 px-4 rounded-md hover:bg-green-600 flex items-center gap-2"
                  >
                    <FontAwesomeIcon icon={faPlus} />
                    افزودن بانک جدید
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting || isLoading}
                  className="bg-blue-500 text-white py-2 px-6 rounded-md hover:bg-blue-600 disabled:opacity-50"
                >
                  {isSubmitting || isLoading
                    ? "در حال ذخیره..."
                    : "ذخیره تغییرات"}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </Layout>
  );
}

export default GeneralSettingsPage;
