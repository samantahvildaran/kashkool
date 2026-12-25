/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { WarehouseCurrentStock } from "../../services/dto/warehouse.dto";
import formatJalaliDate from "../../utils/formatData";
import Loading from "../ui/elements/Loading";
import CustomInput from "../ui/elements/CustomInput";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import { EditIcon } from "../ui/icons";

interface WarehouseStockTableProps {
  stockItems: WarehouseCurrentStock[];
  isLoading?: boolean;
  fetchInventory?: (page: number) => void;
  currentPage?: number;
}

const InventoryEditSchema = Yup.object().shape({
  inventory_id: Yup.number(),
  product_id: Yup.number().required("محصول الزامی است"),
  quantity: Yup.number().required("تعداد الزامی است"),
});

const WarehouseStockTable = ({
  stockItems,
  isLoading,
  fetchInventory,
  currentPage,
}: WarehouseStockTableProps) => {
  const { callApi } = useApi<any>();
  const [editingItem, setEditingItem] = useState<WarehouseCurrentStock | null>(
    null
  );
  const [updatedItemId, setUpdatedItemId] = useState<number | null>(null);

  const handleEditClick = (item: any) => {
    setEditingItem(item);
  };

  const handleCancelEdit = () => {
    setEditingItem(null);
  };

  const handleUpdateInventory = async (values: any, { setSubmitting }: any) => {
    try {
      await callApi("post", `${API_ENDPOINTS.WAREHOUSE_ADJUST_STOCK}`, {
        product_id: values.product_id,
        quantity: Number(values.quantity),
      });
      if (fetchInventory && currentPage !== undefined) {
        fetchInventory(currentPage);
      }
      setUpdatedItemId(values.product_id);
      setEditingItem(null);
      toast.success("موجودی با موفقیت ویرایش شد.");
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loading />
      </div>
    );
  }

  return (
    <div className="overflow-x-auto hide-scrollbar rounded-lg border border-gray-200 shadow-sm">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              تصویر محصول
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              نام محصول
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              موجودی فعلی
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              آخرین بروزرسانی
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              وضعیت موجودی
            </th>
            <th className="operations-column px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              عملیات
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {stockItems?.map((item, index) => (
            <tr
              key={`${item.product_id}-${index}`}
              className={`hover:bg-gray-50 ${
                updatedItemId === item.product_id
                  ? "bg-gray-200 transition-colors duration-500"
                  : ""
              }`}
            >
              {editingItem?.product_id === item.product_id ? (
                <td colSpan={7} className="px-6 py-4">
                  <Formik
                    initialValues={{
                      inventory_id: item.product_id,
                      product_id: item.product_id,
                      quantity: item.quantity,
                    }}
                    validationSchema={InventoryEditSchema}
                    onSubmit={handleUpdateInventory}
                  >
                    {({
                      values,
                      setFieldValue,
                      isSubmitting,
                      initialValues,
                    }) => {
                      const isQuantityChanged =
                        values.quantity !== initialValues.quantity;

                      return (
                        <Form id={`edit-form-${item.product_id}`}>
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="flex flex-col">
                              <label className="mb-1 text-sm">محصول</label>
                              <div className="px-3 py-2 border border-gray-300 rounded-md bg-gray-100">
                                {item?.product_name}
                              </div>
                            </div>

                            <div className="flex flex-col">
                              <label className="mb-1 text-sm">تعداد</label>
                              <CustomInput
                                name="quantity"
                                type="text" // تغییر از number به text
                                value={values.quantity}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  // فقط اجازه عدد بده
                                  if (/^\d*$/.test(value)) {
                                    setFieldValue("quantity", value);
                                  }
                                }}
                                className={`w-full ${
                                  isQuantityChanged
                                    ? "bg-yellow-50 border-yellow-400"
                                    : ""
                                }`}
                              />

                              {/* نمایش ارور لحظه‌ای */}
                              {!/^\d*$/.test(values.quantity.toString()) && (
                                <p className="mt-1 text-sm text-red-600">
                                  مقدار باید عدد باشد
                                </p>
                              )}
                            </div>

                            <div className="flex items-center space-x-2 md:col-span-4">
                              <button
                                type="submit"
                                disabled={isSubmitting}
                                className="bg-[#a27a25] text-white py-2 px-4 rounded-md gold-btn"
                              >
                                {isSubmitting ? "ذخیره..." : "ذخیره"}
                              </button>
                              <button
                                type="button"
                                onClick={handleCancelEdit}
                                className="text-gray-600 hover:text-gray-900 py-2 px-4"
                              >
                                انصراف
                              </button>
                            </div>
                          </div>
                        </Form>
                      );
                    }}
                  </Formik>
                </td>
              ) : (
                <>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <img
                      loading="lazy"
                      // @ts-ignore
                      src={item.product_image?.[0]?.link || "test.png"}
                      onError={(e) =>
                        (e.currentTarget.src = "/images/default-image.png")
                      }
                      alt={item.product_name || "محصول"}
                      className="h-12 w-12 rounded-lg object-cover"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {item.product_name || "نام محصول موجود نیست"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.quantity?.toLocaleString().replaceAll(",", "/")} عدد
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {/* @ts-ignore */}
                    {formatJalaliDate(item.updated_at as string, {
                      includeDate: true,
                    }) || "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        item.quantity > 10
                          ? "bg-green-100 text-green-800"
                          : item.quantity > 0
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {item.quantity > 10
                        ? "موجود"
                        : item.quantity > 0
                        ? "کم موجود"
                        : "ناموجود"}
                    </span>
                  </td>
                  <td className="operations-column px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleEditClick(item)}
                      className="text-blue-600 hover:text-blue-900 ml-3"
                      title="ویرایش"
                    >
                      <EditIcon />
                    </button>
                  </td>
                </>
              )}
            </tr>
          ))}
          {(!stockItems || stockItems.length === 0) && (
            <tr>
              <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                موجودی‌ای یافت نشد
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default WarehouseStockTable;
