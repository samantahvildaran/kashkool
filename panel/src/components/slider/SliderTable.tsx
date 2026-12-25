/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { EditIcon, TrashIcon } from "../ui/icons";
import ConfirmModal from "../shared/ConfirmModal";
import CustomInput from "../ui/elements/CustomInput";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import Loading from "../ui/elements/Loading";
import formatJalaliDate from "../../utils/formatData";

interface SliderTableProps {
  sliders: any[];
  onDeleteSlider: (sliderId: number) => void;
  onUpdateSlider: () => void;
  isLoading?: boolean;
}

const SliderSchema = Yup.object().shape({
  name: Yup.string().required("نام اسلایدر الزامی است"),
  slug: Yup.string().required("اسلاگ الزامی است"),
  link: Yup.string().url("لینک معتبر نیست").required("لینک الزامی است"),
  remove_image: Yup.boolean(),
  new_image: Yup.mixed().nullable(),
});

const SliderTable = ({
  sliders,
  onDeleteSlider,
  onUpdateSlider,
  isLoading,
}: SliderTableProps) => {
  const { callApi } = useApi<any>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSliderId, setSelectedSliderId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [currentEditingSlider, setCurrentEditingSlider] = useState<any | null>(
    null
  );

  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (editingId && currentEditingSlider && currentEditingSlider.image_url) {
      setImagePreviewUrl(currentEditingSlider.image_url);
    } else {
      setImagePreviewUrl(null);
    }
  }, [editingId, currentEditingSlider]);

  const handleDeleteClick = (sliderId: number) => {
    setSelectedSliderId(sliderId);
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedSliderId) {
      await onDeleteSlider(selectedSliderId);
      setIsModalOpen(false);
      setSelectedSliderId(null);
    }
  };

  const handleEditClick = (slider: any) => {
    setEditingId(slider.id);
    setCurrentEditingSlider(slider);
    setImagePreviewUrl(slider.image_url || null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setCurrentEditingSlider(null);
    setImagePreviewUrl(null);
  };

  const handleUpdateSlider = async (values: any, { setSubmitting }: any) => {
    try {
      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("slug", values.slug);
      formData.append("link", values.link);

      if (values.remove_image) {
        formData.append("remove_image", "true");
      }

      if (values.new_image && !values.remove_image) {
        formData.append("image", values.new_image);
      }

      await callApi(
        "post",
        `${API_ENDPOINTS.SLIDERS}/${editingId!.toString()}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      await onUpdateSlider();
      setEditingId(null);
      setCurrentEditingSlider(null);
      setImagePreviewUrl(null);
      toast.success("اسلایدر با موفقیت ویرایش شد.");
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
        <div className="printable-area">
          <div className="min-w-full divide-y divide-gray-200">
            <div className="bg-gray-50 flex">
              <div className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider flex-1">
                تصویر
              </div>
              <div className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider flex-1">
                نام
              </div>
              <div className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider flex-1">
                لینک
              </div>
              <div className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider flex-1">
                آخرین بروزرسانی
              </div>
              <div className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider operations-column flex-1">
                عملیات
              </div>
            </div>

            <div className="bg-white divide-y divide-gray-200">
              {sliders?.map((slider) => (
                <div key={slider.id} className="w-full">
                  {editingId === slider.id && currentEditingSlider ? (
                    <div className="bg-blue-50 flex flex-col md:flex-row divide-x divide-gray-200">
                      <Formik
                        initialValues={{
                          name: currentEditingSlider.name,
                          slug: currentEditingSlider.slug,
                          link: currentEditingSlider.link,
                          remove_image: false,
                          new_image: null,
                        }}
                        validationSchema={SliderSchema}
                        onSubmit={handleUpdateSlider}
                        enableReinitialize={true}
                      >
                        {({
                          values,
                          handleChange,
                          setFieldValue,
                          isSubmitting,
                        }) => (
                          <Form className="flex flex-1 flex-wrap md:flex-nowrap gap-4 items-center w-full px-6 py-4">
                            <div className="relative w-full md:w-1/4">
                              <input
                                id={`image-upload-${slider.id}`}
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                  if (e.target.files && e.target.files[0]) {
                                    const file = e.target.files[0];
                                    setFieldValue("new_image", file);
                                    setFieldValue("remove_image", false);
                                    setImagePreviewUrl(
                                      URL.createObjectURL(file)
                                    );
                                  }
                                }}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                              />
                              <div className="border-2 border-dashed border-gray-300 rounded-md p-2 text-center hover:border-blue-500 transition-colors h-24 flex items-center justify-center flex-col">
                                {imagePreviewUrl && !values.remove_image ? (
                                  <div className="relative">
                                    <img
                                      src={imagePreviewUrl}
                                      alt="Slider Preview"
                                      className="w-20 h-16 object-cover mx-auto rounded"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setFieldValue("remove_image", true);
                                        setFieldValue("new_image", null);
                                        setImagePreviewUrl(null);
                                      }}
                                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs z-20"
                                    >
                                      ×
                                    </button>
                                  </div>
                                ) : (
                                  <>
                                    <svg
                                      className="mx-auto h-12 w-12 text-gray-400"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                      xmlns="http://www.w3.org/2000/svg"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                      ></path>
                                    </svg>
                                    <p className="mt-1 text-sm text-gray-600">
                                      {values.new_image
                                        ? values.new_image
                                        : "تصویر را انتخاب یا اینجا رها کنید"}
                                    </p>
                                  </>
                                )}
                              </div>
                            </div>

                            <div className="w-full md:w-1/4">
                              <label
                                htmlFor="name"
                                className="block text-sm font-medium text-gray-700"
                              >
                                نام اسلایدر
                              </label>
                              <CustomInput
                                name="name"
                                value={values.name}
                                onChange={handleChange}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                              />
                            </div>

                            <div className="w-full md:w-1/4">
                              <label
                                htmlFor="slug"
                                className="block text-sm font-medium text-gray-700"
                              >
                                اسلاگ
                              </label>
                              <CustomInput
                                name="slug"
                                value={values.slug}
                                onChange={handleChange}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                              />
                            </div>

                            <div className="w-full md:w-1/4">
                              <label
                                htmlFor="link"
                                className="block text-sm font-medium text-gray-700"
                              >
                                لینک
                              </label>
                              <CustomInput
                                name="link"
                                value={values.link}
                                onChange={handleChange}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                              />
                            </div>

                            <div className="w-full md:w-1/4 flex gap-2 justify-end mt-4 md:mt-0">
                              <button
                                type="submit"
                                disabled={isSubmitting}
                                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50"
                              >
                                {isSubmitting ? "در حال ذخیره..." : "ذخیره"}
                              </button>
                              <button
                                type="button"
                                onClick={handleCancelEdit}
                                className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                              >
                                انصراف
                              </button>
                            </div>
                          </Form>
                        )}
                      </Formik>
                    </div>
                  ) : (
                    <div className="flex hover:bg-gray-50 items-center">
                      <div className="px-6 py-4 whitespace-nowrap flex-1">
                        {slider.image_url ? (
                          <img
                            src={slider.image_url}
                            alt={slider.name}
                            className="w-24 min-w-16 h-16 object-cover rounded"
                          />
                        ) : (
                          <span className="text-gray-400">بدون تصویر</span>
                        )}
                      </div>

                      <div className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 flex-1">
                        <div className="font-medium text-gray-800">
                          {slider.name}
                        </div>
                      </div>

                      <div className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 flex-1">
                        <a
                          href={slider.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {slider.link}
                        </a>
                      </div>
                      <div className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 flex-1">
                        {formatJalaliDate(slider.updated_at as string, {
                          includeDate: true,
                        }) || "-"}
                      </div>
                      <div className="px-6 py-4 whitespace-nowrap text-sm font-medium flex operations-column flex-1">
                        <button
                          onClick={() => handleEditClick(slider)}
                          className="text-blue-600 hover:text-blue-900 ml-3"
                          title="ویرایش"
                        >
                          <EditIcon />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(slider.id)}
                          className="text-red-600 hover:text-red-900 ml-3"
                          title="حذف"
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="حذف اسلایدر"
        message="آیا از حذف این اسلایدر مطمئن هستید؟ این عمل غیرقابل بازگشت است."
      />
    </>
  );
};

export default SliderTable;
