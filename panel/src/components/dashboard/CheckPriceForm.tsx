// @ts-nocheck
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { useState, useRef } from "react";
import { toast } from "react-toastify";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "../../services/api/axiosConfig";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import PriceInput from "../ui/elements/PriceInput";

type TabType = "melted" | "silver";

const PriceSchema = Yup.object().shape({
  price: Yup.string()
    .required("قیمت الزامی است")
    .test("is-valid", "قیمت باید عددی معتبر باشد", (value) => {
      if (!value) return false;
      const numericValue = parseFloat(value.replace(/,/g, ""));
      return !isNaN(numericValue) && numericValue > 0;
    }),
});

const fetchBasePrices = async () => {
  const res = await axiosInstance.get(API_ENDPOINTS.DASHBOARD);
  return res.data.data;
};

export default function CheckPriceForm() {
  const submitButtonRef = useRef<HTMLButtonElement>(null);
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<TabType>("melted");

  // --------------------------
  // Fetch last prices (independent)
  // --------------------------
  const { data: dashboardData, isLoading: pricesLoading } = useQuery({
    queryKey: ["check-form-prices"],
    queryFn: fetchBasePrices,
    refetchOnWindowFocus: false,
  });

  const lastMeltedPrice = dashboardData?.spotPrices?.[0]?.price;
  const lastSilverPrice = dashboardData?.spotPricesSilver?.[0]?.price;

  const tabConfig = {
    melted: {
      label: "مظنه طلا آبشده",
      endpoint: API_ENDPOINTS.SPOT_PRICES + "/store",
      lastPrice: lastMeltedPrice,
    },
    silver: {
      label: "مظنه نقره",
      endpoint: API_ENDPOINTS.SILVER_PRICES,
      lastPrice: lastSilverPrice,
    },
  };

  // --------------------------
  //   Mutation “Submit price”
  // --------------------------
  const mutation = useMutation({
    mutationFn: async ({ endpoint, payload }) => {
      return await axiosInstance.post(endpoint, payload);
    },
    onSuccess: () => {
      toast.success(`قیمت ${tabConfig[activeTab].label} با موفقیت ثبت شد.`);
      queryClient.invalidateQueries();
    },
    onError: () => toast.error("خطا در ثبت قیمت"),
  });

  const handleSubmit = async (values, formikHelpers) => {
    try {
      await PriceSchema.validate(values);
      const payload = { price: parseFloat(values.price.replace(/,/g, "")) };

      mutation.mutate({
        endpoint: tabConfig[activeTab].endpoint,
        payload,
      });
    } catch (err) {
      formikHelpers.setFieldTouched("price");
      formikHelpers.setFieldError("price", err.message);
    } finally {
      formikHelpers.setSubmitting(false);
    }
  };

  const formatPrice = (price) => {
    if (!price) return "---";
    const num = parseFloat(price);
    if (isNaN(num)) return "---";
    return num.toLocaleString().replaceAll(",", "/");
  };

  // --------------------------
  //  Render
  // --------------------------
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <h6 className="font-medium mb-6 text-center p-3 dashboard-h6-head text-sm md:text-base">
        ثبت مظنه تهران
      </h6>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 px-6">
        {(["melted", "silver"] as TabType[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`py-3 px-4 text-sm font-medium transition-colors ${
              activeTab === tab
                ? "border-b-2 border-[#a27a25] text-[#a27a25]"
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            {tabConfig[tab].label}
          </button>
        ))}
      </div>

      {/* Form */}
      <div className="px-6 pb-6 pt-6">
        <Formik
          enableReinitialize
          initialValues={{
            price: tabConfig[activeTab].lastPrice
              ? parseFloat(tabConfig[activeTab].lastPrice).toString()
              : "",
          }}
          validationSchema={PriceSchema}
          onSubmit={handleSubmit}
          validateOnChange={false}
          validateOnBlur={false}
        >
          {({
            values,
            errors,
            touched,
            isSubmitting,
            setFieldValue,
            setFieldTouched,
            setFieldError,
            setSubmitting,
          }) => (
            <Form>
              {/* Input */}
              <div className="mb-4">
                <label className="block text-xs font-medium text-gray-700 mb-2">
                  {tabConfig[activeTab].label}
                </label>

                <div className="flex items-center gap-2">
                  {/* PriceInput */}
                  <div className="flex-1">
                    <PriceInput
                      name="price"
                      placeholder="قیمت را وارد کنید"
                      className={`w-full border ${
                        errors.price && touched.price
                          ? "border-red-500"
                          : "border-gray-300"
                      } rounded px-3 py-2 text-sm`}
                      value={values.price}
                      onChange={(e) => {
                        const val = e.target.value.replace(/[^0-9,]/g, "");
                        setFieldValue("price", val);
                      }}
                    />

                    {errors.price && touched.price && (
                      <div className="text-xs text-red-600 mt-1">
                        {errors.price}
                      </div>
                    )}
                  </div>

                  <span className="text-gray-500 text-xs">ریال</span>
                </div>
              </div>

              {/* Submit */}
              <button
                ref={submitButtonRef}
                type="button"
                onClick={() =>
                  handleSubmit(values, {
                    setSubmitting,
                    setFieldTouched,
                    setFieldError,
                  })
                }
                disabled={isSubmitting || mutation.isPending}
                className="w-full py-2 rounded bg-[#a27a25] text-white text-sm font-medium hover:bg-[#8a6a1f]"
              >
                {isSubmitting || mutation.isPending
                  ? "در حال ثبت..."
                  : "ثبت قیمت"}
              </button>

              {/* Last Registered */}
              <div className="bg-gray-50 rounded p-2.5 mt-4">
                <div className="text-xs text-gray-600 mb-1">
                  آخرین قیمت ثبت‌شده:
                </div>
                <div className="text-sm font-bold">
                  {formatPrice(tabConfig[activeTab].lastPrice)} ریال
                </div>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}
