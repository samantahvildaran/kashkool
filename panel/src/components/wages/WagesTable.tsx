/* eslint-disable @typescript-eslint/no-explicit-any */
import { Form, Formik } from "formik";
import { useState } from "react";
import { toast } from "react-toastify";
import * as Yup from "yup";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { Wage } from "../../utils/types/common.types";
import ConfirmModal from "../shared/ConfirmModal";
import CustomInput from "../ui/elements/CustomInput";
import CustomSelect from "../ui/elements/CustomSelect";
import Loading from "../ui/elements/Loading";
import { EditIcon, TrashIcon } from "../ui/icons";

const WageEditSchema = Yup.object().shape({
  from: Yup.string().required("وزن شروع الزامی است"),
  to: Yup.string().required("وزن پایان الزامی است"),
  price: Yup.string().required("مبلغ اجرت الزامی است"),
  category_id: Yup.string().required("دسته‌بندی الزامی است"),
});

const WagesTable = ({
  wages,
  categories,
  onDeleteWage,
  onUpdateCategory,
  isLoading,
  isRep,
}: any) => {
  const { callApi } = useApi<any>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [updatedRowId, setUpdatedRowId] = useState<number | null>(null);

  const [selectedWageId, setSelectedWageId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  const handleDeleteClick = (wageId: number) => {
    setSelectedWageId(wageId);
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedWageId) {
      await onDeleteWage(selectedWageId);
      setIsModalOpen(false);
    }
  };

  const handleEditClick = (wage: any) => {
    setEditingId(wage.id);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  const handleUpdateWage = async (values: any, { setSubmitting }: any) => {
    try {
      const payload = {
        ...values,
        price: values.price ? values.price.toString().replace(/,/g, "") : null,
      };
      if (isRep) {
        await callApi(
          "put",
          `${API_ENDPOINTS.WAGES_REP}?id=${values.id}`,
          payload
        );
      } else {
        await callApi("put", `${API_ENDPOINTS.WAGES}?id=${values.id}`, payload);
      }
      await onUpdateCategory();
      setEditingId(null);
      setUpdatedRowId(values.id);
      toast.success("اجرت با موفقیت ویرایش شد.");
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
    <>
      <div className="overflow-x-auto hide-scrollbar mt-4">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                وزن از
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                وزن تا
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                اجرت
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                دسته‌بندی
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                آخرین بروزرسانی
              </th>
              <th className="operations-column px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                عملیات
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {wages?.map((wage: Wage) => (
              <tr
                key={wage.id}
                className={`hover:bg-gray-50 w-full ${
                  updatedRowId === wage.id ? "bg-gray-200" : ""
                }`}
              >
                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">
                  {editingId === wage.id ? (
                    <Formik
                      initialValues={{
                        id: wage.id,
                        from: wage.from.toString(),
                        to: wage.to.toString(),
                        price: wage.price,
                        category_id: wage.category_id,
                      }}
                      validationSchema={WageEditSchema}
                      onSubmit={handleUpdateWage}
                    >
                      {({ values, handleChange, isSubmitting }) => (
                        <Form id={`edit-form-${wage.id}`}>
                          <div className="flex flex-col gap-4 max-w-[320px] min-w-[180px]">
                            <td className="px-3 py-2 whitespace-nowrap flex flex-col gap-1">
                              <label className="ml-2">وزن از</label>
                              <CustomInput
                                name="from"
                                value={values.from}
                                onChange={handleChange}
                                className="w-full"
                              />
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap flex flex-col gap-1">
                              <label className="ml-2">وزن تا</label>
                              <CustomInput
                                name="to"
                                value={values.to}
                                onChange={handleChange}
                                className="w-full"
                              />
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap flex flex-col gap-1">
                              <label className="ml-2">اجرت (ریال)</label>
                              <CustomInput
                                name="price"
                                value={
                                  values.price
                                    ? Number(values.price).toLocaleString(
                                        "en-US"
                                      ) // show with commas
                                    : ""
                                }
                                onChange={(e) => {
                                  const rawValue = e.target.value.replace(
                                    /[^0-9.]/g,
                                    ""
                                  );
                                  const validValue =
                                    rawValue.split(".").length > 2
                                      ? rawValue.replace(/\.+$/, "")
                                      : rawValue;
                                  handleChange({
                                    target: {
                                      name: "price",
                                      value: validValue,
                                    },
                                  });
                                }}
                                className="w-full"
                              />
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap flex flex-col gap-1">
                              <label className="ml-2">دسته‌بندی</label>
                              <CustomSelect
                                name="category_id"
                                value={values.category_id}
                                onChange={handleChange}
                                className="w-full"
                              >
                                {categories.map((category: any) => (
                                  <option key={category.id} value={category.id}>
                                    {category.name}
                                  </option>
                                ))}
                              </CustomSelect>
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap text-sm font-medium space-x-3">
                              <button
                                type="submit"
                                disabled={isSubmitting}
                                className="bg-[#a27a25] text-white rounded-lg w-20 mt-6 gold-btn"
                              >
                                {isSubmitting ? "ذخیره..." : "ذخیره"}
                              </button>
                              <button
                                type="button"
                                onClick={handleCancelEdit}
                                className="text-gray-600 hover:text-gray-900"
                              >
                                انصراف
                              </button>
                            </td>
                          </div>
                        </Form>
                      )}
                    </Formik>
                  ) : (
                    wage.from.toLocaleString().replaceAll(",", "/")
                  )}
                </td>
                <>
                  <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">
                    {wage.to.toLocaleString().replaceAll(",", "/")}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">
                    {Number(wage.price || 0)
                      .toLocaleString()
                      .replaceAll(",", "/")}{" "}
                    ریال
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">
                    {wage.category?.name || "-"}
                  </td>
                  <td
                    className="px-3 py-2 text-right whitespace-nowrap text-sm text-gray-900"
                    dir="ltr"
                  >
                    {new Date(wage.updated_at!).toLocaleString("fa-IR", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </td>
                  <td className="operations-column px-3 py-2 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleEditClick(wage)}
                      className="text-blue-600 hover:text-blue-900 ml-3"
                      title="ویرایش"
                    >
                      <EditIcon />
                    </button>
                    <button
                      onClick={() => handleDeleteClick(wage.id)}
                      className="text-red-600 hover:text-red-900 ml-3"
                      title="حذف"
                    >
                      <TrashIcon />
                    </button>
                  </td>
                </>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="حذف اجرت"
        message="آیا از حذف این اجرت مطمئن هستید؟ این عمل غیرقابل بازگشت است."
      />
    </>
  );
};

export default WagesTable;
