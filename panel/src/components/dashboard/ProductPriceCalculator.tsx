/* eslint-disable @typescript-eslint/no-explicit-any */
import { Formik, Form } from "formik";
import * as Yup from "yup";
import CustomSelect from "../../components/ui/elements/CustomSelect";
import CustomRadio from "../../components/ui/elements/CustomRadio";
import { useState } from "react";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import { Product2 } from "../../utils/types/common.types";

const ProductPriceSchema = Yup.object().shape({
  productId: Yup.number().required("انتخاب محصول الزامی است"),
  operationType: Yup.string().required("نوع عملیات الزامی است"),
});

function ProductPriceCalculator({
  products,
}: {
  products: Product2[] | undefined;
}) {
  const [calculatedPrice, setCalculatedPrice] = useState<number | null>(null);
  const { callApi, isLoading } = useApi<any>();

  const initialValues = {
    productId: "",
    operationType: "sell",
  };

  const handleSubmit = async (values: any) => {
    const response = await callApi("post", `${API_ENDPOINTS.CALCULATE}`, {
      product_id: values.productId,
      sell: values.operationType === "sell",
    });

    if (response?.data?.product?.price) {
      setCalculatedPrice(response.data?.product.price);
      toast.success("قیمت با موفقیت محاسبه شد.");
    }
  };

  return (
    <div className="bg-white md:col-span-6 col-span-12 rounded-lg shadow-md">
      <h6 className="font-bold text-lg mb-6 dashboard-head">
        محاسبه قیمت محصول
      </h6>
      <Formik
        initialValues={initialValues}
        validationSchema={ProductPriceSchema}
        onSubmit={handleSubmit}
      >
        {({ values, errors, touched, setFieldValue }) => (
          <Form className=" p-6">
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                انتخاب محصول
              </label>
              <CustomSelect
                name="productId"
                value={values.productId}
                onChange={(e) => setFieldValue("productId", e.target.value)}
              >
                <option value="">محصول را انتخاب کنید</option>
                {products?.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </CustomSelect>
            </div>

            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                نوع عملیات
              </label>
              <div className="flex gap-4">
                <CustomRadio
                  name="operationType"
                  label="فروش"
                  value="sell"
                  checked={values.operationType === "sell"}
                  onChange={() => setFieldValue("operationType", "sell")}
                />
                <CustomRadio
                  name="operationType"
                  label="خرید"
                  value="buy"
                  checked={values.operationType === "buy"}
                  onChange={() => setFieldValue("operationType", "buy")}
                />
              </div>
              {touched.operationType && errors.operationType && (
                <div className="mt-1 text-sm text-red-600">
                  {errors.operationType}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="bg-[#a27a25] font-semibold text-[12px] text-white p-[8px] px-3 rounded-[5px]"
            >
              {isLoading ? "در حال محاسبه..." : "محاسبه قیمت"}
            </button>

            {calculatedPrice && (
              <div className="mt-6 border-gray-400 flex items-center justify-between text-gray-600 calculate-price-div">
                <h2 className="font-bold text-lg my-1">قیمت محاسبه شده:</h2>
                <p className="text-lg">
                  {Math.trunc(calculatedPrice).toLocaleString().replaceAll(",", "/") || 0} ریال
                </p>
              </div>
            )}
          </Form>
        )}
      </Formik>
    </div>
  );
}

export default ProductPriceCalculator;
