/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Category, Formula } from "../../utils/types/common.types";
import { EditIcon, TrashIcon } from "../ui/icons";
import ConfirmModal from "../shared/ConfirmModal";
import CustomInput from "../ui/elements/CustomInput";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import SvgUpload from "../ui/elements/SvgUpload";
import Loading from "../ui/elements/Loading";
import CustomSelect from "../ui/elements/CustomSelect";
import formatJalaliDate from "../../utils/formatData";

interface CategoryTableProps {
  categories: Category[];
  onDeleteCategory: (categoryId: number) => void;
  onUpdateCategory: () => void;
  isLoading?: boolean;
  categoryTypes: Formula[];
  formulaList: Formula[];
}

const CategorySchema = Yup.object().shape({
  name: Yup.string().required("نام دسته‌بندی الزامی است"),
  activated_at: Yup.string().required("وضعیت فعال‌سازی الزامی است"),
  type_id: Yup.string().required("انتخاب نوع الزامی است"),
  formula_id: Yup.string().required("انتخاب فرمول الزامی است"),
  remove_image: Yup.boolean(),
});

const CategoryTable = ({
  categories,
  onDeleteCategory,
  onUpdateCategory,
  isLoading,
  categoryTypes,
  formulaList,
}: CategoryTableProps) => {
  const { callApi } = useApi<any>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null
  );
  const [editingId, setEditingId] = useState<number | null>(null);
  const [uploadKeys, setUploadKeys] = useState<{ [key: number]: number }>({});
  const [updatedItemId, setUpdatedItemId] = useState<number | null>(null);

  const handleDeleteClick = (categoryId: number) => {
    setSelectedCategoryId(categoryId);
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedCategoryId) {
      await onDeleteCategory(selectedCategoryId);
      setIsModalOpen(false);
    }
  };

  const handleEditClick = (category: Category) => {
    setEditingId(category.id);
    setUploadKeys((prev) => ({ ...prev, [category.id]: Date.now() }));
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  const handleUpdateCategory = async (values: any, { setSubmitting }: any) => {
    try {
      const formData = new FormData();
      formData.append("category_id", editingId!.toString());
      formData.append("name", values.name);
      formData.append("type_id", values.type_id);
      formData.append("formula_id", values.formula_id);
      formData.append("activated_at", values.activated_at);
      formData.append("remove_image", values.remove_image.toString());

      if (values.new_image) {
        formData.append(
          "image",
          new File([values.new_image], values?.new_image?.name, {
            type: "image/svg+xml",
          }),
          values?.new_image?.name
        );
      }

      await callApi("post", `${API_ENDPOINTS.CATEGORIES}/update`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      await onUpdateCategory();
      setUpdatedItemId(editingId);
      setEditingId(null);
      toast.success("دسته‌بندی با موفقیت ویرایش شد.");

      setTimeout(() => {
        setUpdatedItemId(null);
      }, 2000);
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
                نام دسته بندی
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                فرمول
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                آخرین بروزرسانی
              </th>
              <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider operations-column">
                عملیات
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {categories?.map((category) => (
              <tr
                key={category.id}
                className={`hover:bg-gray-50 transition-colors duration-500 ${
                  updatedItemId === category.id ? "bg-yellow-100" : ""
                }`}
              >
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {editingId === category.id ? (
                    <Formik
                      initialValues={{
                        name: category.name,
                        type_id: category.type_id,
                        formula_id: category.formula_id,
                        activated_at: category.activated_at ? "true" : "false",
                        remove_image: false,
                        new_image: null,
                      }}
                      validationSchema={CategorySchema}
                      onSubmit={handleUpdateCategory}
                    >
                      {({
                        values,
                        handleChange,
                        setFieldValue,
                        isSubmitting,
                      }) => (
                        <Form id={`edit-form-${category.id}`}>
                          <div className="flex flex-col gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                نام دسته‌بندی
                              </label>
                              <CustomInput
                                name="name"
                                value={values.name}
                                onChange={handleChange}
                                className="w-full"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                نوع دسته‌بندی
                              </label>
                              <CustomSelect
                                name="type_id"
                                value={values.type_id}
                                onChange={handleChange}
                                defaultValue={category?.type_id}
                              >
                                <option value="">انتخاب کنید</option>
                                {categoryTypes.map((type) => (
                                  <option key={type.id} value={type.id}>
                                    {type.name}
                                  </option>
                                ))}
                              </CustomSelect>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                فرمول
                              </label>
                              <CustomSelect
                                name="formula_id"
                                value={values.formula_id}
                                onChange={handleChange}
                                defaultValue={category?.formula_id}
                              >
                                <option value="">انتخاب کنید</option>
                                {formulaList.map((formula) => (
                                  <option key={formula.id} value={formula.id}>
                                    {formula.name}
                                  </option>
                                ))}
                              </CustomSelect>
                            </div>
                            <div className="flex items-center gap-4">
                              {category.link && !values.remove_image && (
                                <div className="relative">
                                  <img
                                    src={category.link}
                                    alt={category.name}
                                    className="w-12 h-12 object-cover rounded"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setFieldValue("remove_image", true)
                                    }
                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                                  >
                                    ×
                                  </button>
                                </div>
                              )}

                              {(!category.link || values.remove_image) && (
                                <SvgUpload
                                  key={uploadKeys[category.id] || 0}
                                  onFilesChange={(file) =>
                                    setFieldValue("new_image", file)
                                  }
                                  accept="image/svg+xml"
                                />
                              )}
                            </div>

                            <div className="flex gap-2">
                              <button
                                type="submit"
                                disabled={isSubmitting}
                                className="text-green-600 hover:text-green-900 px-3 py-1 bg-green-50 rounded"
                              >
                                {isSubmitting ? "در حال ذخیره..." : "ذخیره"}
                              </button>
                              <button
                                type="button"
                                onClick={handleCancelEdit}
                                className="text-gray-600 hover:text-gray-900 px-3 py-1 bg-gray-50 rounded"
                              >
                                انصراف
                              </button>
                            </div>
                          </div>
                        </Form>
                      )}
                    </Formik>
                  ) : (
                    <div className="font-medium text-gray-800 flex items-center gap-3">
                      <img
                        src={category?.link || "/images/default-image.png"}
                        onError={(e) =>
                          (e.currentTarget.src = "/images/default-image.png")
                        }
                        alt={category.name}
                        className="w-12 h-12 object-cover rounded"
                      />
                      {category.name}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {category?.formula?.name}
                </td>
                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatJalaliDate(category.updated_at as string, {
                    includeDate: true,
                  }) || "-"}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex operations-column">
                  {editingId !== category.id && (
                    <>
                      <button
                        onClick={() => handleEditClick(category)}
                        className="text-blue-600 hover:text-blue-900 ml-3"
                        title="ویرایش"
                      >
                        <EditIcon />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(category.id)}
                        className="text-red-600 hover:text-red-900 ml-3"
                        title="حذف"
                      >
                        <TrashIcon />
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="حذف دسته بندی"
        message="آیا از حذف این دسته بندی مطمئن هستید؟ این عمل غیرقابل بازگشت است."
      />
    </>
  );
};

export default CategoryTable;
