/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Inventory } from "../../utils/types/common.types";
import Loading from "../ui/elements/Loading";
import formatJalaliDate from "../../utils/formatData";
import CustomInput from "../ui/elements/CustomInput";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";

interface InventoryTableProps {
  inventory: Inventory[];
  isLoading: boolean;
  onRefresh?: () => void;
}

const InventoryEditSchema = Yup.object().shape({
  inventory_id: Yup.number().required(),
  quantity: Yup.number()
    .required("تعداد الزامی است")
    .min(0, "تعداد نمی‌تواند منفی باشد"),
});

const InventoryTable = ({
  inventory,
  isLoading,
  onRefresh,
}: InventoryTableProps) => {
  const { callApi } = useApi<any>();
  const [editingItem, setEditingItem] = useState<Inventory | null>(null);
  const [updatedItemId, setUpdatedItemId] = useState<number | null>(null);

  const handleCancelEdit = () => {
    setEditingItem(null);
  };

  const handleUpdateInventory = async (values: any, { setSubmitting }: any) => {
    try {
      await callApi("post", API_ENDPOINTS.INVENTORIES_UPDATE, {
        inventory_id: values.inventory_id,
        quantity: Number(values.quantity),
      });

      if (onRefresh) {
        onRefresh();
      }

      setUpdatedItemId(values.inventory_id);
      setEditingItem(null);
      toast.success("موجودی با موفقیت ویرایش شد.");

      setTimeout(() => {
        setUpdatedItemId(null);
      }, 2000);
    } catch (error) {
      console.log("خطا در ویرایش موجودی.");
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

  const totalQuantity = inventory?.reduce(
    (sum: number, item: Inventory) => sum + (item.stock?.current_stock || 0),
    0
  );

  return (
    <div className="overflow-x-auto hide-scrollbar mt-4">
      <div className="printable-area">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                محصول
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                دسته بندی
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                تعداد
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                آخرین بروزرسانی
              </th>
              {/* <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                عملیات
              </th> */}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {inventory?.map((inventoryItem: Inventory) => (
              <tr
                key={inventoryItem.id}
                className={`hover:bg-gray-50 w-full transition-colors duration-500 ${
                  updatedItemId === inventoryItem.id ? "bg-yellow-100" : ""
                }`}
              >
                {editingItem?.id === inventoryItem.id ? (
                  <td colSpan={5} className="px-6 py-4">
                    <Formik
                      initialValues={{
                        inventory_id: inventoryItem.id,
                        quantity: inventoryItem.stock?.current_stock || 0,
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
                          <Form id={`edit-form-${inventoryItem.id}`}>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                              <div className="flex flex-col">
                                <label className="mb-1 text-sm font-medium">
                                  محصول
                                </label>
                                <div className="px-3 py-2 border border-gray-300 rounded-md bg-gray-100">
                                  {inventoryItem?.name}
                                </div>
                              </div>

                              <div className="flex flex-col">
                                <label className="mb-1 text-sm font-medium">
                                  دسته بندی
                                </label>
                                <div className="px-3 py-2 border border-gray-300 rounded-md bg-gray-100">
                                  {inventoryItem?.category?.name || "-"}
                                </div>
                              </div>

                              <div className="flex flex-col">
                                <label className="mb-1 text-sm font-medium">
                                  تعداد
                                </label>
                                <CustomInput
                                  name="quantity"
                                  type="number"
                                  value={values.quantity}
                                  onChange={(e) =>
                                    setFieldValue("quantity", e.target.value)
                                  }
                                  className={`w-full ${
                                    isQuantityChanged
                                      ? "bg-yellow-50 border-yellow-400"
                                      : ""
                                  }`}
                                />
                              </div>

                              <div className="flex items-center space-x-2 md:col-span-4 gap-2">
                                <button
                                  type="submit"
                                  disabled={isSubmitting}
                                  className="bg-[#a27a25] text-white py-2 px-4 rounded-md hover:bg-[#8a6420] transition-colors"
                                >
                                  {isSubmitting ? "ذخیره..." : "ذخیره"}
                                </button>
                                <button
                                  type="button"
                                  onClick={handleCancelEdit}
                                  className="text-gray-600 hover:text-gray-900 py-2 px-4 border border-gray-300 rounded-md"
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
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {inventoryItem?.name || "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {inventoryItem?.category?.name || "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {inventoryItem?.stock?.current_stock}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatJalaliDate(inventoryItem.updated_at || "", {
                        includeDate: true,
                      })}
                    </td>
                    {/* <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleEditClick(inventoryItem)}
                        className="text-blue-600 hover:text-blue-900"
                        title="ویرایش"
                      >
                        <EditIcon />
                      </button>
                    </td> */}
                  </>
                )}
              </tr>
            ))}
            <tr className="hover:bg-gray-50 w-full border-t">
              <td className="px-6 py-4 pt-5"></td>
              <td className="px-6 py-4 pt-5"></td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 pt-5 font-bold">
                جمع کل : {totalQuantity || 0}
              </td>
              <td className="px-6 py-4 pt-5"></td>
              <td className="px-6 py-4 pt-5"></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InventoryTable;
