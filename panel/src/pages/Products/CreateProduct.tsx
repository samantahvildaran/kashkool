/* eslint-disable @typescript-eslint/no-explicit-any */
import Layout from "../../components/shared/Layout";
import {Formik, Form} from "formik";
import * as Yup from "yup";
import CustomInput from "../../components/ui/elements/CustomInput";
import ToggleSwitch from "../../components/ui/elements/ToggleSwitch";
import CustomSelect from "../../components/ui/elements/CustomSelect";
import FileUpload from "../../components/ui/elements/FileUpload";
import CustomTextarea from "../../components/ui/elements/CustomTextarea";
import {Category} from "../../utils/types/common.types";
import {useEffect, useState} from "react";
import axiosInstance from "../../services/api/axiosConfig";
import {API_ENDPOINTS} from "../../services/api/apiEndpoints";
import useApi from "../../hooks/useApi";
import {useNavigate} from "react-router";
import {toast} from "react-toastify";

const ProductsSchema = Yup.object().shape({
    name: Yup.string().required("نام محصول الزامی است"),
    descriptions: Yup.string(),
    category_id: Yup.string().required("دسته‌بندی الزامی است"),
    weight: Yup.number()
        .required("وزن الزامی است")
        .positive("وزن باید مثبت باشد"),
    fineness: Yup.number()
        .required("عیار الزامی است")
        .positive("عیار باید مثبت باشد"),
});

function CreateProduct() {
    const {callApi, data} = useApi<any>();
    const navigate = useNavigate();
    const [categories, setCategories] = useState<Category[]>([]);
    const fetchCategories = async () => {
        const response = await axiosInstance.get<{
            data: Category[];
        }>(`${API_ENDPOINTS.CATEGORIES}?is_activated=true`);
        setCategories(
            response?.data?.data.filter(category =>
                !["category_type_silver_bar", "category_type_silver", "category_type_melted"].includes(category.type.slug)
            )
        );
    };
    useEffect(() => {
        fetchCategories();
    }, []);
    const initialValues = {
        name: "",
        descriptions: "",
        category_id: "",
        weight: "",
        fineness: "",
        price: "",
        is_special: false,
        is_active: true,
        pictures: [],
        activated_at: true,
    };

    useEffect(() => {
        if (data) {
            toast.success("محصول با موفقیت ثبت شد.");
            navigate("/products");
        }
    }, [data, navigate]);

    const handleSubmit = async (values: any, {setSubmitting}: any) => {
        try {
            const formData = new FormData();

            formData.append("name", values.name);
            formData.append("descriptions", values.descriptions);
            formData.append("category_id", values.category_id);
            formData.append("weight", values.weight);
            formData.append("fineness", values.fineness);
            formData.append("price", "1");
            formData.append("is_special", values.is_special.toString());
            formData.append("is_active", values.is_active.toString());
            formData.append("activated_at", values.activated_at.toString());

            if (values.pictures && values.pictures.length > 0) {
                values.pictures.forEach((fileObj: any, index: number) => {
                    const blob = new Blob([fileObj.file], {type: fileObj.file.type});
                    formData.append(`pictures[${index}][image]`, blob, fileObj.file.name);
                    formData.append(
                        `pictures[${index}][description]`,
                        fileObj.description || ""
                    );
                });
            }

            await callApi("post", API_ENDPOINTS.PRODUCTS, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            setSubmitting(false);
        } catch (err) {
            setSubmitting(false);
        }
    };

    return (
        <Layout>
            <h1 className="text-xl font-bold mb-2">اضافه کردن محصول</h1>
            <p className="text-gray-500 mb-6">
                محصولاتی که در فروشگاه شما قابل دسترسی هستند در اینجا ثبت می‌شوند
            </p>

            <div className="md:px-20">
                <div className="mx-auto bg-white p-6 rounded-lg shadow-md">
                    <h1 className="text-xl font-bold mb-8">اطلاعات محصول</h1>
                    <Formik
                        initialValues={initialValues}
                        validationSchema={ProductsSchema}
                        onSubmit={handleSubmit}
                    >
                        {({isSubmitting, values, errors, touched, setFieldValue}) => (
                            <Form>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            نام محصول
                                        </label>
                                        <CustomInput
                                            name="name"
                                            placeholder="نام محصول"
                                            className="w-full"
                                        />
                                        {touched.name && errors.name && (
                                            <div className="mt-1 text-sm text-red-600">
                                                {errors.name}
                                            </div>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            دسته‌بندی
                                        </label>
                                        <CustomSelect name="category_id">
                                            <option value="">انتخاب دسته‌بندی</option>
                                            {categories.map((category) => (
                                                <option value={category?.id}>{category?.name}</option>
                                            ))}
                                        </CustomSelect>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            توضیحات
                                        </label>
                                        <CustomTextarea
                                            name="descriptions"
                                            placeholder="توضیحات محصول"
                                            className="w-full min-h-40"
                                        />
                                        {touched.descriptions && errors.descriptions && (
                                            <div className="mt-1 text-sm text-red-600">
                                                {errors.descriptions}
                                            </div>
                                        )}
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                وزن (گرم)
                                            </label>
                                            <CustomInput
                                                name="weight"
                                                type="number"
                                                placeholder="40"
                                                className="w-full"
                                            />
                                            {touched.weight && errors.weight && (
                                                <div className="mt-1 text-sm text-red-600">
                                                    {errors.weight}
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                عیار
                                            </label>
                                            <CustomInput
                                                name="fineness"
                                                type="number"
                                                placeholder="50"
                                                className="w-full"
                                            />
                                            {touched.fineness && errors.fineness && (
                                                <div className="mt-1 text-sm text-red-600">
                                                    {errors.fineness}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 items-center">
                                    <div className="flex flex-col gap-6 mb-6">
                                        <div className="flex items-center">
                                            <ToggleSwitch
                                                checked={values.is_special}
                                                onChange={() =>
                                                    setFieldValue("is_special", !values.is_special)
                                                }
                                                label={`آیا این محصول خاص است؟ ${
                                                    values.is_special ? "بله" : "خیر"
                                                }`}
                                            />
                                        </div>

                                        <div className="flex items-center">
                                            <ToggleSwitch
                                                checked={values.is_active}
                                                onChange={() =>
                                                    setFieldValue("is_active", !values.is_active)
                                                }
                                                label={`وضعیت: ${
                                                    values.is_active ? "فعال" : "غیرفعال"
                                                }`}
                                            />
                                        </div>
                                    </div>

                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            تصویر محصول
                                        </label>
                                        <FileUpload
                                            onFilesChange={(files) =>
                                                setFieldValue("pictures", files)
                                            }
                                            accept="image/*"
                                            multiple={true}
                                            label="فایل‌ها را انتخاب کنید"
                                            maxFiles={5}
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className=" bg-[#a27a25] text-white py-3 px-6 rounded-md  gold-btn"
                                >
                                    {isSubmitting ? "در حال ثبت..." : "افزودن محصول"}
                                </button>
                            </Form>
                        )}
                    </Formik>
                </div>
                {" "}
            </div>
        </Layout>
    );
}

export default CreateProduct;
