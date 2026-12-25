// @ts-nocheck
import { useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import Layout from "../../components/shared/Layout";
import useApi from "../../hooks/useApi";
import { useWarehouseStock } from "../../hooks/useWarehouseStock";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import { useNavigate } from "react-router";
import {
  TransferToInventoryRequest,
  Product,
} from "../../services/dto/warehouse.dto";
import PriceInput from "../../components/ui/elements/PriceInput";
import ProductSelector from "../../components/warehouse/ProductSelector";
import ProductStockInfo from "../../components/warehouse/ProductStockInfo";

const validationSchema = Yup.object({
  product_id: Yup.number().required("انتخاب محصول الزامی است"),
  quantity: Yup.number()
    .typeError("تعداد باید عدد باشد")
    .required("تعداد الزامی است"),
});

function WarehouseTransferToInventory() {
  const { callApi, isLoading } = useApi();
  const navigate = useNavigate();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const {
    wholesaleStock,
    retailStock,
    loading: stockLoading,
    error: stockError,
  } = useWarehouseStock(selectedProduct?.product_id || null);
  const handleSubmit = async (
    values: TransferToInventoryRequest,
    { resetForm }
  ) => {
    // بررسی اینکه محصول انتخاب شده باشد
    if (!selectedProduct) {
      toast.error("لطفاً محصول مورد نظر را انتخاب کنید.");
      return;
    }

    if (selectedProduct.quantity === 0) {
      toast.error("این محصول در گاوصندوق عمده موجود نیست.");
      return;
    }
    if (!values.quantity && values.quantity !== 0) {
      toast.error("مقدار انتقال وارد نشده است.");
      return;
    }
    if (values.quantity > selectedProduct.quantity) {
      toast.error(
        `تعداد انتقال نمی‌تواند بیشتر از موجودی گاوصندوق عمده باشد (${selectedProduct.quantity} عدد).`
      );
      return;
    }

    const response = await callApi(
      "post",
      API_ENDPOINTS.WAREHOUSE_TRANSFER_TO_INVENTORY,
      {
        ...values,
        quantity: +values.quantity,
        product_id: selectedProduct.product_id,
      }
    );

    if (response?.success) {
      toast.success("انتقال از گاوصندوق عمده به خرده با موفقیت انجام شد.");
      resetForm();
      setSelectedProduct(null);
    }
  };

  return (
    <Layout>
      <div className="mx-auto">
        <div className="mb-6">
          <h1 className="text-xl font-bold mb-2">انتقال از عمده به خرده</h1>
          <p className="text-gray-500">
            انتقال موجودی از گاوصندوق عمده به خرده
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <Formik
            initialValues={{
              product_id: 0,
              quantity: 0,
              wholesaleStock: wholesaleStock,
            }}
            enableReinitialize
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {/* @ts-ignore */}
            {({ setFieldValue, errors, touched, values }) => (
              <Form className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    انتخاب محصول *
                  </label>
                  <ProductSelector
                    selectedProduct={selectedProduct}
                    onProductSelect={(product) => {
                      setSelectedProduct(product);
                      setFieldValue("product_id", product?.product_id);
                      setFieldValue("quantity", 0); // ریست کردن تعداد هنگام تغییر محصول
                    }}
                  />
                  {touched.product_id && errors.product_id && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.product_id}
                    </p>
                  )}
                </div>

                {selectedProduct && (
                  <ProductStockInfo
                    product={selectedProduct}
                    warehouseStock={selectedProduct.quantity}
                    inventoryStock={selectedProduct.product_quantity}
                    loading={stockLoading}
                  />
                )}

                {stockError && (
                  <div className="bg-red-50 border border-red-200 rounded-md p-4">
                    <p className="text-sm text-red-600">{stockError}</p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    تعداد انتقال *
                  </label>
                  <PriceInput
                    name="quantity"
                    className="w-full"
                    placeholder="تعداد مورد نظر برای انتقال"
                    disabled={
                      !selectedProduct || wholesaleStock === 0 || stockLoading
                    }
                  />
                  {touched.quantity && errors.quantity && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.quantity}
                    </p>
                  )}
                  {selectedProduct && wholesaleStock !== null && (
                    <p className="mt-1 text-xs text-gray-500">
                      حداکثر قابل انتقال: {wholesaleStock} عدد
                    </p>
                  )}
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-5 w-5 text-blue-400"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <div className="mr-3">
                      <h3 className="text-sm font-medium text-blue-800">
                        توجه
                      </h3>
                      <p className="mt-2 text-sm text-blue-700">
                        با انجام این عملیات، موجودی از گاوصندوق عمده کسر شده و
                        به گاوصندوق خرده انتقال خواهد یافت.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => navigate("/warehouse")}
                    className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    انصراف
                  </button>
                  <button
                    type="submit"
                    disabled={
                      isLoading ||
                      !selectedProduct ||
                      wholesaleStock === 0 ||
                      stockLoading ||
                      stockError !== null
                    }
                    className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                  >
                    {isLoading ? "در حال انتقال..." : "انتقال به خرده"}
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </Layout>
  );
}

export default WarehouseTransferToInventory;
