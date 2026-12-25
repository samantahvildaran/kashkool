/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import {Formik, Form} from "formik";
import * as Yup from "yup";
import useApi from "../../hooks/useApi";
import {useEffect, useState} from "react";
import {API_ENDPOINTS} from "../../services/api/apiEndpoints";
import {toast} from "react-toastify";
import PriceInput from "../ui/elements/PriceInput";
import {useQueryClient} from "@tanstack/react-query";

interface NewTodayPriceProps {
    melted?: boolean;
    silver?: boolean;
    onPriceSubmitted?: (type: "spot" | "melted" | "silver") => void;
    fetchDashboardData: () => void;
    lastBuyPrice?: string;
    lastSellPrice?: string;
}

const PriceSchema = Yup.object().shape({
    buyPrice: Yup.string()
        .required("قیمت خرید الزامی است")
        .test("is-valid-buy", "قیمت خرید باید عددی معتبر باشد", (value) => {
            if (!value) return false;
            const numericValue = parseFloat(value.replace(/,/g, ""));
            return !isNaN(numericValue) && numericValue > 0;
        }),
    sellPrice: Yup.string()
        .required("قیمت فروش الزامی است")
        .test("is-valid-sell", "قیمت فروش باید عددی معتبر باشد", (value) => {
            if (!value) return false;
            const numericValue = parseFloat(value.replace(/,/g, ""));
            return !isNaN(numericValue) && numericValue > 0;
        }),
});

function NewTodayPrice({
                           melted,
                           silver,
                           fetchDashboardData,
                           lastBuyPrice,
                           lastSellPrice,
                       }: NewTodayPriceProps) {
    const queryClient = useQueryClient();
    const {callApi, data} = useApi<any>();
    const [isBuyLoading, setIsBuyLoading] = useState(false);
    const [isSellLoading, setIsSellLoading] = useState(false);

    const initialValues = {
        buyPrice: "",
        sellPrice: "",
    };

    const getTitle = () => {
        if (silver) return "ثبت مظنه نقره";
        if (melted) return "ثبت مظنه آبشده";
        return "ثبت مظنه شمش و سکه";
    };

    const getEndpoint = () => {
        if (silver) return API_ENDPOINTS.SILVER_PRICES;
        if (melted) return API_ENDPOINTS.MELTED_PRICES;
        return API_ENDPOINTS.COINBAR_PRICES;
    };

    const formatPrice = (price?: string) => {
        if (!price) return "---";
        const numericPrice = parseFloat(price);
        if (isNaN(numericPrice)) return "---";
        return numericPrice.toLocaleString().replaceAll(",", "/");
    };
    const handleSubmit = async (
        values: any,
        {setSubmitting, setFieldError, setFieldTouched}: any,
        type: "buy" | "sell"
    ) => {
        try {
            await Yup.reach(PriceSchema, `${type}Price`).validate(
                values[`${type}Price`]
            );

            if (type === "buy") setIsBuyLoading(true);
            else setIsSellLoading(true);

            let payload;

            if (silver) {
                payload = {
                    price: parseFloat(values[`${type}Price`].replace(/,/g, "")),
                    buy: type === "buy" ? true : false,
                };
            } else {
                payload = {
                    price: parseFloat(values[`${type}Price`].replace(/,/g, "")),
                    type: melted ? type : undefined,
                    buy: melted ? undefined : type === "buy",
                };
            }

            const endpoint = getEndpoint();
            await callApi("post", endpoint, payload);

            fetchDashboardData();
        } catch (error: any) {
            setFieldTouched(`${type}Price`, true, false);
            setFieldError(`${type}Price`, error.message || "مقدار نامعتبر است");
        } finally {
            setSubmitting(false);
            setIsBuyLoading(false);
            setIsSellLoading(false);
            queryClient.invalidateQueries({queryKey: ["dashboard-chart"]});
            queryClient.invalidateQueries({queryKey: ["dashboard"]});
        }
    };

    useEffect(() => {
        if (data && typeof data === "object" && data !== null) {
            toast.success("مظنه با موفقیت ثبت شد.");
        }
    }, [data]);

    const getInputClass = (error: any, touched: any) =>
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
                        buyPrice: lastBuyPrice ? parseFloat(lastBuyPrice).toString() : "",
                        sellPrice: lastSellPrice
                            ? parseFloat(lastSellPrice).toString()
                            : "",
                    }}
                    enableReinitialize={true}
                    validationSchema={PriceSchema}
                    onSubmit={() => {
                    }}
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
                            {/* Buy Price */}
                            <div className="flex items-center gap-2 mb-3 pt-3">
                                <div className="flex-1">
                                    <PriceInput
                                        name="buyPrice"
                                        placeholder="قیمت خرید"
                                        className={getInputClass(errors.buyPrice, touched.buyPrice)}
                                        value={values.buyPrice}
                                        onChange={(e: { target: { value: string } }) => {
                                            const value = e.target.value.replace(/[^0-9,]/g, "");
                                            setFieldValue("buyPrice", value);
                                        }}
                                    />
                                    {errors.buyPrice && touched.buyPrice && (
                                        <div className="mt-1 text-sm text-red-600">
                                            {errors.buyPrice}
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
                                                setFieldValue,
                                            },
                                            "buy"
                                        )
                                    }
                                    disabled={isSubmitting || isBuyLoading}
                                    className="bg-[#a27a25] font-semibold text-[12px] text-white p-[8px] px-3 rounded-[5px] shadow-md mb-4 hover:bg-[#936f22] transition-colors duration-200"
                                >
                                    {isSubmitting || isBuyLoading
                                        ? "در حال ثبت خرید..."
                                        : "ثبت مظنه خرید"}
                                </button>
                                <div
                                    className="bg-[#999] font-semibold text-[10px] text-white p-[8px] px-3 rounded-[5px] shadow-md mb-4">
                                    <span className="text-[11px]">آخرین قیمت ثبت شده:</span>
                                    <span className="text-[12px] font-bold">
                    {formatPrice(lastBuyPrice)} ریال
                  </span>
                                </div>
                            </div>
                            {/* Sell Price */}
                            <div className="flex items-center gap-2 mb-3 pt-3">
                                <div className="flex-1">
                                    <PriceInput
                                        name="sellPrice"
                                        placeholder="قیمت فروش"
                                        className={getInputClass(
                                            errors.sellPrice,
                                            touched.sellPrice
                                        )}
                                        value={values.sellPrice}
                                        onChange={(e: { target: { value: string } }) => {
                                            const value = e.target.value.replace(/[^0-9,]/g, "");
                                            setFieldValue("sellPrice", value);
                                        }}
                                    />
                                    {errors.sellPrice && touched.sellPrice && (
                                        <div className="mt-1 text-sm text-red-600">
                                            {errors.sellPrice}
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
                                                setFieldValue,
                                            },
                                            "sell"
                                        )
                                    }
                                    disabled={isSubmitting || isSellLoading}
                                    className="bg-[#a27a25] font-semibold text-[12px] text-white p-[8px] px-3 rounded-[5px] min-w-[128px] shadow-md hover:bg-[#936f22] transition-colors duration-200"
                                >
                                    {isSubmitting || isSellLoading
                                        ? "در حال ثبت فروش..."
                                        : "ثبت مظنه فروش"}
                                </button>
                                <div
                                    className="bg-[#999] font-semibold text-[10px] text-white p-[8px] px-3 rounded-[5px] shadow-md">
                                    <span className="text-[11px]">آخرین قیمت ثبت شده:</span>
                                    <span className="text-[12px] font-bold">
                    {formatPrice(lastSellPrice)} ریال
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

export default NewTodayPrice;
