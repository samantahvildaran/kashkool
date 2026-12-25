// @ts-nocheck
import { Formik, Form } from "formik";
import * as Yup from "yup";
import useApi from "../../hooks/useApi";
import { useEffect, useState, useRef } from "react";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import PriceInput from "../ui/elements/PriceInput";
import { useQueryClient } from "@tanstack/react-query";

interface ProfitMarginFormProps {
  fetchDashboardData: () => void;
  lastPrices?: {
    coinBarRetailBuy?: string;
    coinBarRetailSell?: string;
    meltedRetailBuy?: string;
    meltedRetailSell?: string;
    silverRetailBuy?: string;
    silverRetailSell?: string;
    coinBarWholesaleBuy?: string;
    coinBarWholesaleSell?: string;
    meltedWholesaleBuy?: string;
    meltedWholesaleSell?: string;
    silverWholesaleBuy?: string;
    silverWholesaleSell?: string;
  };
}

const PriceSchema = Yup.object().shape({
  coinBarRetailBuy: Yup.string()
    .required("سود خرید سکه و شمش خرده الزامی است")
    .test("is-valid", "مقدار باید عددی معتبر باشد", (value) => {
      if (!value) return false;
      const numericValue = parseFloat(value.replace(/,/g, ""));
      return !isNaN(numericValue) && numericValue >= 0;
    }),
  coinBarRetailSell: Yup.string()
    .required("سود فروش سکه و شمش خرده الزامی است")
    .test("is-valid", "مقدار باید عددی معتبر باشد", (value) => {
      if (!value) return false;
      const numericValue = parseFloat(value.replace(/,/g, ""));
      return !isNaN(numericValue) && numericValue >= 0;
    }),
  meltedRetailBuy: Yup.string()
    .required("سود خرید طلای آبشده خرده الزامی است")
    .test("is-valid", "مقدار باید عددی معتبر باشد", (value) => {
      if (!value) return false;
      const numericValue = parseFloat(value.replace(/,/g, ""));
      return !isNaN(numericValue) && numericValue >= 0;
    }),
  meltedRetailSell: Yup.string()
    .required("سود فروش طلای آبشده خرده الزامی است")
    .test("is-valid", "مقدار باید عددی معتبر باشد", (value) => {
      if (!value) return false;
      const numericValue = parseFloat(value.replace(/,/g, ""));
      return !isNaN(numericValue) && numericValue >= 0;
    }),
  silverRetailBuy: Yup.string()
    .required("سود خرید نقره آبشده خرده الزامی است")
    .test("is-valid", "مقدار باید عددی معتبر باشد", (value) => {
      if (!value) return false;
      const numericValue = parseFloat(value.replace(/,/g, ""));
      return !isNaN(numericValue) && numericValue >= 0;
    }),
  silverRetailSell: Yup.string()
    .required("سود فروش نقره آبشده خرده الزامی است")
    .test("is-valid", "مقدار باید عددی معتبر باشد", (value) => {
      if (!value) return false;
      const numericValue = parseFloat(value.replace(/,/g, ""));
      return !isNaN(numericValue) && numericValue >= 0;
    }),
  coinBarWholesaleBuy: Yup.string()
    .required("سود خرید سکه و شمش عمده الزامی است")
    .test("is-valid", "مقدار باید عددی معتبر باشد", (value) => {
      if (!value) return false;
      const numericValue = parseFloat(value.replace(/,/g, ""));
      return !isNaN(numericValue) && numericValue >= 0;
    }),
  coinBarWholesaleSell: Yup.string()
    .required("سود فروش سکه و شمش عمده الزامی است")
    .test("is-valid", "مقدار باید عددی معتبر باشد", (value) => {
      if (!value) return false;
      const numericValue = parseFloat(value.replace(/,/g, ""));
      return !isNaN(numericValue) && numericValue >= 0;
    }),
  meltedWholesaleBuy: Yup.string()
    .required("سود خرید طلای آبشده عمده الزامی است")
    .test("is-valid", "مقدار باید عددی معتبر باشد", (value) => {
      if (!value) return false;
      const numericValue = parseFloat(value.replace(/,/g, ""));
      return !isNaN(numericValue) && numericValue >= 0;
    }),
  meltedWholesaleSell: Yup.string()
    .required("سود فروش طلای آبشده عمده الزامی است")
    .test("is-valid", "مقدار باید عددی معتبر باشد", (value) => {
      if (!value) return false;
      const numericValue = parseFloat(value.replace(/,/g, ""));
      return !isNaN(numericValue) && numericValue >= 0;
    }),
  silverWholesaleBuy: Yup.string()
    .required("سود خرید نقره آبشده عمده الزامی است")
    .test("is-valid", "مقدار باید عددی معتبر باشد", (value) => {
      if (!value) return false;
      const numericValue = parseFloat(value.replace(/,/g, ""));
      return !isNaN(numericValue) && numericValue >= 0;
    }),
  silverWholesaleSell: Yup.string()
    .required("سود فروش نقره آبشده عمده الزامی است")
    .test("is-valid", "مقدار باید عددی معتبر باشد", (value) => {
      if (!value) return false;
      const numericValue = parseFloat(value.replace(/,/g, ""));
      return !isNaN(numericValue) && numericValue >= 0;
    }),
});

interface FormValues {
  [key: string]: string;
}

interface FieldConfig {
  name: string;
  label: string;
  section: string;
  product: string;
  type: "buy" | "sell";
}

const profitMarginFields: FieldConfig[] = [
  {
    name: "coinBarRetailBuy",
    label: "سود خرید",
    section: "retail",
    product: "coinBar",
    type: "buy",
  },
  {
    name: "coinBarRetailSell",
    label: "سود فروش  ",
    section: "retail",
    product: "coinBar",
    type: "sell",
  },
  {
    name: "meltedRetailBuy",
    label: "سود خرید",
    section: "retail",
    product: "melted",
    type: "buy",
  },
  {
    name: "meltedRetailSell",
    label: "سود فروش  ",
    section: "retail",
    product: "melted",
    type: "sell",
  },
  {
    name: "silverRetailBuy",
    label: "سود خرید",
    section: "retail",
    product: "silver",
    type: "buy",
  },
  {
    name: "silverRetailSell",
    label: "سود فروش  ",
    section: "retail",
    product: "silver",
    type: "sell",
  },
  {
    name: "coinBarWholesaleBuy",
    label: "سود خرید",
    section: "wholesale",
    product: "coinBar",
    type: "buy",
  },
  {
    name: "coinBarWholesaleSell",
    label: "سود فروش  ",
    section: "wholesale",
    product: "coinBar",
    type: "sell",
  },
  {
    name: "meltedWholesaleBuy",
    label: "سود خرید",
    section: "wholesale",
    product: "melted",
    type: "buy",
  },
  {
    name: "meltedWholesaleSell",
    label: "سود فروش  ",
    section: "wholesale",
    product: "melted",
    type: "sell",
  },
  {
    name: "silverWholesaleBuy",
    label: "سود خرید",
    section: "wholesale",
    product: "silver",
    type: "buy",
  },
  {
    name: "silverWholesaleSell",
    label: "سود فروش  ",
    section: "wholesale",
    product: "silver",
    type: "sell",
  },
];

const groupedRetailFields = [
  {
    title: "سکه و شمش",
    fields: profitMarginFields.filter(
      (f) => f.section === "retail" && f.product === "coinBar"
    ),
  },
  {
    title: "طلای آبشده",
    fields: profitMarginFields.filter(
      (f) => f.section === "retail" && f.product === "melted"
    ),
  },
  {
    title: "نقره آبشده",
    fields: profitMarginFields.filter(
      (f) => f.section === "retail" && f.product === "silver"
    ),
  },
];

const groupedWholesaleFields = [
  {
    title: "سکه و شمش",
    fields: profitMarginFields.filter(
      (f) => f.section === "wholesale" && f.product === "coinBar"
    ),
  },
  {
    title: "طلای آبشده",
    fields: profitMarginFields.filter(
      (f) => f.section === "wholesale" && f.product === "melted"
    ),
  },
  {
    title: "نقره آبشده",
    fields: profitMarginFields.filter(
      (f) => f.section === "wholesale" && f.product === "silver"
    ),
  },
];

function ProfitMarginForm({
  fetchDashboardData,
  lastPrices = {},
}: ProfitMarginFormProps) {
  const queryClient = useQueryClient();
  const { callApi, data } = useApi<unknown>();
  const [loadingField, setLoadingField] = useState<string | null>(null);
  const [focusedButton, setFocusedButton] = useState<string | null>(null);

  const initialValues: FormValues = {
    coinBarRetailBuy: lastPrices.coinBarRetailBuy
      ? parseFloat(lastPrices.coinBarRetailBuy).toString()
      : "",
    coinBarRetailSell: lastPrices.coinBarRetailSell
      ? parseFloat(lastPrices.coinBarRetailSell).toString()
      : "",
    meltedRetailBuy: lastPrices.meltedRetailBuy
      ? parseFloat(lastPrices.meltedRetailBuy).toString()
      : "",
    meltedRetailSell: lastPrices.meltedRetailSell
      ? parseFloat(lastPrices.meltedRetailSell).toString()
      : "",
    silverRetailBuy: lastPrices.silverRetailBuy
      ? parseFloat(lastPrices.silverRetailBuy).toString()
      : "",
    silverRetailSell: lastPrices.silverRetailSell
      ? parseFloat(lastPrices.silverRetailSell).toString()
      : "",
    coinBarWholesaleBuy: lastPrices.coinBarWholesaleBuy
      ? parseFloat(lastPrices.coinBarWholesaleBuy).toString()
      : "",
    coinBarWholesaleSell: lastPrices.coinBarWholesaleSell
      ? parseFloat(lastPrices.coinBarWholesaleSell).toString()
      : "",
    meltedWholesaleBuy: lastPrices.meltedWholesaleBuy
      ? parseFloat(lastPrices.meltedWholesaleBuy).toString()
      : "",
    meltedWholesaleSell: lastPrices.meltedWholesaleSell
      ? parseFloat(lastPrices.meltedWholesaleSell).toString()
      : "",
    silverWholesaleBuy: lastPrices.silverWholesaleBuy
      ? parseFloat(lastPrices.silverWholesaleBuy).toString()
      : "",
    silverWholesaleSell: lastPrices.silverWholesaleSell
      ? parseFloat(lastPrices.silverWholesaleSell).toString()
      : "",
  };

  const getTypeFromField = (fieldName: string): string => {
    if (fieldName.includes("coinBar")) return "coin_bar";
    if (fieldName.includes("melted")) return "gold";
    return "silver";
  };

  const getBuyFromField = (fieldName: string): boolean => {
    return fieldName.includes("Buy");
  };

  const getIsRepresentativeFromField = (fieldName: string): boolean => {
    return fieldName.includes("Wholesale");
  };

  const formatPrice = (price?: string) => {
    if (!price) return "---";
    const numericPrice = parseFloat(price);
    if (isNaN(numericPrice)) return "---";
    return numericPrice.toLocaleString().replaceAll(",", "/");
  };

  const handleSubmit = async (
    values: FormValues,
    { setFieldError, setFieldTouched, setSubmitting }: any,
    fieldName: string
  ) => {
    try {
      await Yup.reach(PriceSchema, fieldName).validate(values[fieldName]);

      setLoadingField(fieldName);

      const payload = {
        price: parseFloat(values[fieldName].replace(/,/g, "")),
        type: getTypeFromField(fieldName),
        buy: getBuyFromField(fieldName),
        is_sell: getBuyFromField(fieldName) ? "false" : "true",
        is_representative: getIsRepresentativeFromField(fieldName)
          ? "true"
          : "false",
      };

      await callApi("post", API_ENDPOINTS.BIDASKSPREAD, payload);
      fetchDashboardData();
    } catch (error: any) {
      setFieldTouched(fieldName, true, false);
      setFieldError(fieldName, error.message || "مقدار نامعتبر است");
    } finally {
      setSubmitting(false);
      setLoadingField(null);
      queryClient.invalidateQueries({ queryKey: ["bid-ask-spread"] });
    }
  };

  useEffect(() => {
    if (data && typeof data === "object" && data !== null) {
      toast.success("سود با موفقیت ثبت شد.");
    }
  }, [data]);

  const getInputClass = (error: any, touched: any) =>
    `w-full border ${
      error && touched ? "border-red-500" : "border-gray-300"
    } rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-[#a27a25] focus:border-transparent transition-all`;

  const renderFieldPair = (
    buyField: FieldConfig,
    sellField: FieldConfig,
    values: FormValues,
    errors: any,
    touched: any,
    setFieldValue: any,
    setSubmitting: any,
    setFieldTouched: any,
    setFieldError: any,
    isSubmitting: boolean,
    baseTabIndex: number
  ) => {
    const getLastPrice = (fieldName: string) => {
      return lastPrices[fieldName as keyof typeof lastPrices];
    };

    return (
      <div className="bg-gray-100 p-2 rounded-md grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-2">
            {buyField.label}
          </label>
          <div className="flex items-start gap-2 mb-2">
            <div className="flex-1">
              <PriceInput
                tabIndex={baseTabIndex}
                name={buyField.name}
                placeholder="0"
                className={getInputClass(
                  errors[buyField.name],
                  touched[buyField.name]
                )}
                value={values[buyField.name]}
                onChange={(e) => {
                  const value = e.target.value.replace(/[^0-9,]/g, "");
                  setFieldValue(buyField.name, value);
                }}
              />
              {errors[buyField.name] && touched[buyField.name] && (
                <div className="mt-1 text-xs text-red-600">
                  {errors[buyField.name]}
                </div>
              )}
            </div>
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
                  buyField.name
                )
              }
              onFocus={() => setFocusedButton(buyField.name)}
              onBlur={() => setFocusedButton(null)}
              disabled={isSubmitting || loadingField === buyField.name}
              tabIndex={baseTabIndex + 1}
              className={`px-3 py-2 rounded text-xs font-bold whitespace-nowrap transition-all duration-200 ${
                focusedButton === buyField.name
                  ? "bg-[#8a6a1f] ring-2 ring-[#a27a25] ring-offset-2"
                  : "bg-[#a27a25]"
              } text-white hover:bg-[#8a6a1f] disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {loadingField === buyField.name ? "..." : "ثبت"}
            </button>
          </div>
          <div className="bg-gray-50  rounded p-2">
            <div className="text-[10px] text-gray-600 mb-0.5">آخرین قیمت:</div>
            <div className="text-xs font-bold text-gray-800">
              {formatPrice(getLastPrice(buyField.name))} ریال
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 mb-2">
            {sellField.label}
          </label>
          <div className="flex items-start gap-2 mb-2">
            <div className="flex-1">
              <PriceInput
                tabIndex={baseTabIndex + 2}
                name={sellField.name}
                placeholder="0"
                className={getInputClass(
                  errors[sellField.name],
                  touched[sellField.name]
                )}
                value={values[sellField.name]}
                onChange={(e) => {
                  const value = e.target.value.replace(/[^0-9,]/g, "");
                  setFieldValue(sellField.name, value);
                }}
              />
              {errors[sellField.name] && touched[sellField.name] && (
                <div className="mt-1 text-xs text-red-600">
                  {errors[sellField.name]}
                </div>
              )}
            </div>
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
                  sellField.name
                )
              }
              onFocus={() => setFocusedButton(sellField.name)}
              onBlur={() => setFocusedButton(null)}
              disabled={isSubmitting || loadingField === sellField.name}
              tabIndex={baseTabIndex + 3}
              className={`px-3 py-2 rounded text-xs font-bold whitespace-nowrap transition-all duration-200 ${
                focusedButton === sellField.name
                  ? "bg-[#8a6a1f] ring-2 ring-[#a27a25] ring-offset-2"
                  : "bg-[#a27a25]"
              } text-white hover:bg-[#8a6a1f] disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {loadingField === sellField.name ? "..." : "ثبت"}
            </button>
          </div>
          <div className="bg-gray-50 rounded p-2">
            <div className="text-[10px] text-gray-600 mb-0.5">آخرین قیمت:</div>
            <div className="text-xs font-bold text-gray-800">
              {formatPrice(getLastPrice(sellField.name))} ریال
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full bg-white rounded-lg shadow-md overflow-hidden">
      <h6 className="font-medium mb-6 text-center p-3 dashboard-h6-head text-sm md:text-base">
        ثبت سود خرید و فروش
      </h6>
      <div className="px-6 pb-6">
        <Formik
          initialValues={initialValues}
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
            <Form>
              <div className="mb-8">
                <h3 className="h-10 p-2 bg-[#001862] rounded-md text-center text-white text-base font-semibold mb-4 pb-2 border-b border-gray-200">
                  ثبت قیمت خرده
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {groupedRetailFields.map((group, groupIndex) => (
                    <div
                      key={group.title}
                      className={`${
                        group.fields[0].product === "melted"
                          ? "border border-yellow-400 bg-yellow-50 rounded-md p-2"
                          : ""
                      }`}
                    >
                      {" "}
                      <h4
                        className={`${
                          group.fields[0].product === "melted"
                            ? "text-sm font-semibold text-yellow-500 mb-4 pb-1 border-b border-gray-100 border"
                            : "text-sm font-semibold text-gray-600 mb-4 pb-1 border-b border-gray-100"
                        }`}
                      >
                        {group.title}
                      </h4>
                      {renderFieldPair(
                        group.fields[0],
                        group.fields[1],
                        values,
                        errors,
                        touched,
                        setFieldValue,
                        setSubmitting,
                        setFieldTouched,
                        setFieldError,
                        isSubmitting,
                        groupIndex * 4 + 100
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <h3 className="h-10 p-2 bg-[#001862] rounded-md text-center text-white text-base font-semibold mb-4 pb-2 border-b border-gray-200">
                  ثبت قیمت عمده
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {groupedWholesaleFields.map((group, groupIndex) => (
                    <div
                      key={group.title}
                      className={`${
                        group.fields[0].product === "melted"
                          ? "border border-yellow-400 bg-yellow-50 rounded-md p-2"
                          : ""
                      }`}
                    >
                      {" "}
                      <h4
                        className={`${
                          group.fields[0].product === "melted"
                            ? "text-sm font-semibold text-yellow-500 mb-4 pb-1 border-b border-gray-100 border"
                            : "text-sm font-semibold text-gray-600 mb-4 pb-1 border-b border-gray-100"
                        }`}
                      >
                        {group.title}
                      </h4>
                      {renderFieldPair(
                        group.fields[0],
                        group.fields[1],
                        values,
                        errors,
                        touched,
                        setFieldValue,
                        setSubmitting,
                        setFieldTouched,
                        setFieldError,
                        isSubmitting,
                        groupIndex * 4 + 200
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}

export default ProfitMarginForm;
