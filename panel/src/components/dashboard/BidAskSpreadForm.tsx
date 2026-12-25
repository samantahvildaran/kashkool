// @ts-nocheck
import { Formik, Form } from "formik";
import * as Yup from "yup";
import useApi from "../../hooks/useApi";
import { useEffect, useState } from "react";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import PriceInput from "../ui/elements/PriceInput";
import { useQueryClient } from "@tanstack/react-query";

interface BidAskSpreadFormProps {
  type: "gold" | "silver";
  fetchDashboardData?: () => void;
  lastRepPrice?: string;
  lastCustomerPrice?: string;
}

const PriceSchema = Yup.object().shape({
  repPrice: Yup.string()
    .required("قیمت نماینده الزامی است")
    .test("is-valid-rep", "قیمت نماینده باید عددی معتبر باشد", (value) => {
      if (!value) return false;
      const numericValue = parseFloat(value.replace(/,/g, ""));
      return !isNaN(numericValue) && numericValue > 0;
    }),
  customerPrice: Yup.string()
    .required("قیمت مشتری الزامی است")
    .test("is-valid-customer", "قیمت مشتری باید عددی معتبر باشد", (value) => {
      if (!value) return false;
      const numericValue = parseFloat(value.replace(/,/g, ""));
      return !isNaN(numericValue) && numericValue > 0;
    }),
});

function BidAskSpreadForm({
  type,
  fetchDashboardData,
  lastRepPrice,
  lastCustomerPrice,
}: BidAskSpreadFormProps) {
  const queryClient = useQueryClient();
  const { callApi, data } = useApi<unknown>();
  const [isRepLoading, setIsRepLoading] = useState(false);
  const [isCustomerLoading, setIsCustomerLoading] = useState(false);

  const getTitle = () => {
    const typeText = type === "gold" ? "طلا" : "نقره";
    return `ثبت اختلاف آبشده ${typeText}`;
  };

  const formatPrice = (price?: string) => {
    if (!price) return "---";
    const numericPrice = parseFloat(price);
    if (isNaN(numericPrice)) return "---";
    return numericPrice.toLocaleString().replaceAll(",", "/")
  };

  const handleSubmit = async (
    values: { repPrice: string; customerPrice: string },
    {
      setSubmitting,
      setFieldError,
      setFieldTouched,
    }: {
      setSubmitting: (isSubmitting: boolean) => void;
      setFieldError: (field: string, message: string) => void;
      setFieldTouched: (
        field: string,
        touched: boolean,
        shouldValidate?: boolean
      ) => void;
    },
    priceType: "rep" | "customer"
  ) => {
    try {
      await Yup.reach(PriceSchema, `${priceType}Price`).validate(
        values[`${priceType}Price`]
      );

      if (priceType === "rep") setIsRepLoading(true);
      else setIsCustomerLoading(true);

      const payload = {
        price: parseFloat(values[`${priceType}Price`].replace(/,/g, "")),
        is_representative: priceType === "rep" ? "true" : "false",
        type: type,
      };

      await callApi("post", API_ENDPOINTS.BIDASKSPREAD, payload);

      if (fetchDashboardData) {
        fetchDashboardData();
      }
    } catch (error: unknown) {
      if (error instanceof Error) {
        setFieldTouched(`${priceType}Price`, true, false);
        setFieldError(
          `${priceType}Price`,
          error.message || "مقدار نامعتبر است"
        );
      }
    } finally {
      setSubmitting(false);
      setIsRepLoading(false);
      setIsCustomerLoading(false);
      queryClient.invalidateQueries({ queryKey: ["bid-ask-spread"] });
    }
  };

  useEffect(() => {
    if (data && typeof data === "object" && data !== null) {
      toast.success("اختلاف آبشده با موفقیت ثبت شد.");
    }
  }, [data]);

  const getInputClass = (
    error: string | undefined,
    touched: boolean | undefined
  ) =>
    `w-full border ${
      error && touched ? "border-red-500" : "border-gray-300"
    } rounded px-2 py-1`;

  return (
    <div className="w-full bg-white rounded-lg shadow-md max-h-96 overflow-hidden">
      <h6 className="font-medium mb-6 text-center p-[9px] dashboard-h6-head">
        {getTitle()}
      </h6>
      <div className="px-6">
        <Formik
          initialValues={{
            repPrice: lastRepPrice ? parseFloat(lastRepPrice).toString() : "",
            customerPrice: lastCustomerPrice
              ? parseFloat(lastCustomerPrice).toString()
              : "",
          }}
          enableReinitialize={true}
          validationSchema={PriceSchema}
          onSubmit={() => {}}
          validateOnBlur={false}
          validateOnChange={false}
        >
          {({
            isSubmitting,
            values,
            errors,
            touched,
            setFieldValue,
            setFieldTouched,
            setSubmitting,
            setFieldError,
          }) => (
            <Form className="pb-6 px-0">
              <div className="flex items-center gap-2 mb-3 pt-3">
                <div className="flex-1">
                  <PriceInput
                    name="repPrice"
                    placeholder="قیمت نماینده"
                    className={getInputClass(errors.repPrice, touched.repPrice)}
                    value={values.repPrice}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      const value = e.target.value.replace(/[^0-9,]/g, "");
                      setFieldValue("repPrice", value);
                    }}
                  />
                  {errors.repPrice && touched.repPrice && (
                    <div className="mt-1 text-sm text-red-600">
                      {errors.repPrice}
                    </div>
                  )}
                </div>
                <span className="text-gray-500 text-xs">ریال</span>
              </div>
              <div className="flex items-center gap-x-2">
                <button
                  type="button"
                  onClick={() =>
                    handleSubmit(
                      values,
                      {
                        setSubmitting,
                        setFieldTouched,
                        setFieldError,
                      },
                      "rep"
                    )
                  }
                  disabled={isSubmitting || isRepLoading}
                  className="bg-[#a27a25] font-semibold text-[12px] text-white p-[8px] px-3 rounded-[5px] min-w-[128px] shadow-md mb-4 hover:bg-[#936f22] transition-colors duration-200"
                >
                  {isSubmitting || isRepLoading
                    ? "در حال ثبت..."
                    : "ثبت قیمت نماینده"}
                </button>
                <div className="bg-[#999] font-semibold text-[10px] text-white p-[8px] px-3 rounded-[5px] shadow-md mb-4">
                  <span className="text-[11px]">آخرین قیمت ثبت شده:</span>
                  <span className="text-[12px] font-bold">
                    {formatPrice(lastRepPrice)} ریال
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 mb-3 pt-3">
                <div className="flex-1">
                  <PriceInput
                    name="customerPrice"
                    placeholder="قیمت مشتری"
                    className={getInputClass(
                      errors.customerPrice,
                      touched.customerPrice
                    )}
                    value={values.customerPrice}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      const value = e.target.value.replace(/[^0-9,]/g, "");
                      setFieldValue("customerPrice", value);
                    }}
                  />
                  {errors.customerPrice && touched.customerPrice && (
                    <div className="mt-1 text-sm text-red-600">
                      {errors.customerPrice}
                    </div>
                  )}
                </div>
                <span className="text-gray-500 text-xs">ریال</span>
              </div>
              <div className="flex items-center gap-x-2">
                <button
                  type="button"
                  onClick={() =>
                    handleSubmit(
                      values,
                      {
                        setSubmitting,
                        setFieldTouched,
                        setFieldError,
                      },
                      "customer"
                    )
                  }
                  disabled={isSubmitting || isCustomerLoading}
                  className="bg-[#a27a25] font-semibold text-[12px] text-white p-[8px] px-3 rounded-[5px] min-w-[128px] shadow-md hover:bg-[#936f22] transition-colors duration-200"
                >
                  {isSubmitting || isCustomerLoading
                    ? "در حال ثبت..."
                    : "ثبت قیمت مشتری"}
                </button>
                <div className="bg-[#999] font-semibold text-[10px] text-white p-[8px] px-3 rounded-[5px] shadow-md">
                  <span className="text-[11px]">آخرین قیمت ثبت شده:</span>
                  <span className="text-[12px] font-bold">
                    {formatPrice(lastCustomerPrice)} ریال
                  </span>
                </div>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}

export default BidAskSpreadForm;
