import { useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { WarehouseStockItem } from "../../services/dto/warehouse.dto";
import CustomInput from "../ui/elements/CustomInput";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";

interface EditStockModalProps {
  item: WarehouseStockItem;
  onClose: () => void;
  onSuccess: () => void;
}

const EditStockSchema = Yup.object().shape({
  quantity: Yup.number()
    .required("تعداد الزامی است")
    .min(0, "تعداد نمی‌تواند منفی باشد"),
});

export default function EditStockModal({
  item,
  onClose,
  onSuccess,
}: EditStockModalProps) {
  const { callApi, isLoading } = useApi();
  const [initialValues] = useState({
    quantity: item.quantity,
  });

  const handleSubmit = async (
    values: { quantity: number },
    { setSubmitting }: any
  ) => {
    try {
      const payload = {
        product_id: item.product_id,
        quantity: values.quantity,
      };

      const response = await callApi(
        "post",
        API_ENDPOINTS.WAREHOUSE_ADJUST_STOCK,
        payload
      );

      if (response) {
        toast.success("موجودی با موفقیت ویرایش شد.");
        onSuccess();
      }
    } catch (error) {
      console.log("خطا در ویرایش موجودی.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/20 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">ویرایش موجودی</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
            type="button"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="mb-4">
          <p className="text-sm text-gray-600">
            <span className="font-medium">محصول:</span> {item.product.name}
          </p>
          <p className="text-sm text-gray-600 mt-1">
            <span className="font-medium">موجودی فعلی:</span>{" "}
            {item.quantity.toLocaleString().replaceAll(",", "/")} عدد
          </p>
        </div>

        <Formik
          initialValues={initialValues}
          validationSchema={EditStockSchema}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting, errors, touched }) => (
            <Form>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  تعداد جدید
                </label>
                <CustomInput
                  name="quantity"
                  type="number"
                  placeholder="تعداد جدید را وارد کنید"
                  className="w-full"
                  min="0"
                />
                {touched.quantity && errors.quantity && (
                  <div className="mt-1 text-sm text-red-600">
                    {errors.quantity}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  disabled={isSubmitting || isLoading}
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || isLoading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {isSubmitting || isLoading ? "در حال ذخیره..." : "ذخیره"}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}
