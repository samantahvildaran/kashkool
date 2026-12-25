/* eslint-disable @typescript-eslint/no-explicit-any */
import { Formik, Form } from "formik";
import * as Yup from "yup";
import useApi from "../../hooks/useApi";
import { useEffect, useState } from "react";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import PriceInput from "../ui/elements/PriceInput";

interface DifferentPriceProps {
  onSpreadSubmitted?: (type: "coin" | "melted") => void;
  coinDiffId: number;
  meltedDiffId: number;
}

function DifferentPrice({
  onSpreadSubmitted,
  coinDiffId,
  meltedDiffId,
}: DifferentPriceProps) {
  const { callApi, data } = useApi<any>();
  const [isCoinLoading, setIsCoinLoading] = useState(false);
  const [isMeltedLoading, setIsMeltedLoading] = useState(false);

  const initialValues = {
    coinPrice: "",
    meltedPrice: "",
  };

  const coinSchema = Yup.object().shape({
    coinPrice: Yup.string().required("اختلاف سکه الزامی است"),
  });

  const meltedSchema = Yup.object().shape({
    meltedPrice: Yup.string().required("اختلاف آبشده الزامی است"),
  });

  const handleSubmit = async (
    values: any,
    { setSubmitting, resetForm }: any,
    type: "coin" | "melted"
  ) => {
    try {
      if (type === "coin") setIsCoinLoading(true);
      else setIsMeltedLoading(true);

      const payload = {
        price: parseFloat(values[`${type}Price`].replace(/,/g, "")),
        type_id: type === "coin" ? coinDiffId : meltedDiffId,
      };

      await callApi("post", API_ENDPOINTS.BIDASKSPREAD, payload);

      setSubmitting(false);
      resetForm({ values: { ...initialValues } });

      if (onSpreadSubmitted) onSpreadSubmitted(type);
    } catch {
      setSubmitting(false);
    } finally {
      if (type === "coin") setIsCoinLoading(false);
      else setIsMeltedLoading(false);
    }
  };

  useEffect(() => {
    if (data) {
      toast.success("اختلاف خرید و فروش با موفقیت ثبت شد.");
    }
  }, [data]);

  return (
    <div className="bg-white rounded-lg shadow-md max-h-96 overflow-hidden">
      <h6 className="font-medium mb-6 text-center p-[9px] dashboard-h6-head">
        ثبت اختلاف خرید و فروش
      </h6>

      <div className="px-6">
        <Formik initialValues={initialValues} onSubmit={() => {}}>
          {({
            isSubmitting,
            values,
            errors,
            setFieldValue,
            setErrors,
          }) => (
            <Form className="pb-6 px-0">
              {/* Coin Price */}
              <div className="flex items-center gap-2 mb-3 pt-3">
                <div className="flex-1">
                  <PriceInput
                    name="coinPrice"
                    placeholder="اختلاف سکه"
                    className={`w-full border ${
                      errors.coinPrice ? "border-red-500" : "border-gray-300"
                    }`}
                    value={values.coinPrice}
                    onChange={(e: { target: { value: string } }) => {
                      const value = e.target.value.replace(/[^0-9,]/g, "");
                      setFieldValue("coinPrice", value);
                    }}
                  />

                  {errors.coinPrice && (
                    <div className="mt-1 text-sm text-red-600">
                      {errors.coinPrice}
                    </div>
                  )}
                </div>
                <span className="text-gray-500 text-xs">ریال</span>
              </div>

              <button
                type="button"
                onClick={async () => {
                  try {
                    await coinSchema.validate(
                      { coinPrice: values.coinPrice },
                      { abortEarly: false }
                    );
                    handleSubmit(
                      values,
                      {
                        setSubmitting: (val: boolean) =>
                          setFieldValue("isSubmitting", val),
                        resetForm: () => {
                          setFieldValue("coinPrice", "");
                        },
                      },
                      "coin"
                    );
                    setErrors({ ...errors, coinPrice: "" });
                  } catch (err: any) {
                    if (err.inner) {
                      setErrors({
                        ...errors,
                        coinPrice: err.inner.find(
                          (e: any) => e.path === "coinPrice"
                        )?.message,
                      });
                    }
                  }
                }}
                disabled={isSubmitting || isCoinLoading}
                className="bg-[#a27a25] font-semibold text-[12px] text-white p-[8px] px-3 rounded-[5px] min-w-[128px] shadow-md mb-4"
              >
                {isCoinLoading ? "در حال ثبت سکه..." : "ثبت اختلاف سکه"}
              </button>

              {/* Melted Price */}
              <div className="flex items-center gap-2 mb-3 pt-3">
                <div className="flex-1">
                  <PriceInput
                    name="meltedPrice"
                    placeholder="اختلاف آبشده"
                    className={`w-full border ${
                      errors.meltedPrice ? "border-red-500" : "border-gray-300"
                    }`}
                    value={values.meltedPrice}
                    onChange={(e: { target: { value: string } }) => {
                      const value = e.target.value.replace(/[^0-9,]/g, "");
                      setFieldValue("meltedPrice", value);
                    }}
                  />

                  {errors.meltedPrice && (
                    <div className="mt-1 text-sm text-red-600">
                      {errors.meltedPrice}
                    </div>
                  )}
                </div>
                <span className="text-gray-500 text-xs">ریال</span>
              </div>

              <button
                type="button"
                onClick={async () => {
                  try {
                    await meltedSchema.validate(
                      { meltedPrice: values.meltedPrice },
                      { abortEarly: false }
                    );
                    handleSubmit(
                      values,
                      {
                        setSubmitting: (val: boolean) =>
                          setFieldValue("isSubmitting", val),
                        resetForm: () => {
                          setFieldValue("meltedPrice", "");
                        },
                      },
                      "melted"
                    );
                    setErrors({ ...errors, meltedPrice: "" });
                  } catch (err: any) {
                    if (err.inner) {
                      setErrors({
                        ...errors,
                        meltedPrice: err.inner.find(
                          (e: any) => e.path === "meltedPrice"
                        )?.message,
                      });
                    }
                  }
                }}
                disabled={isSubmitting || isMeltedLoading}
                className="bg-[#a27a25] font-semibold text-[12px] text-white p-[8px] px-3 rounded-[5px] min-w-[128px] shadow-md"
              >
                {isMeltedLoading ? "در حال ثبت آبشده..." : "ثبت اختلاف آبشده"}
              </button>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}

export default DifferentPrice;
