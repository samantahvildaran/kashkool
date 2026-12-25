/* eslint-disable @typescript-eslint/no-explicit-any */
import Layout from "../../components/shared/Layout";
import {Formik, Form} from "formik";
import * as Yup from "yup";
import CustomInput from "../../components/ui/elements/CustomInput";
import ToggleSwitch from "../../components/ui/elements/ToggleSwitch";
import CustomSelect from "../../components/ui/elements/CustomSelect";
import CustomTextarea from "../../components/ui/elements/CustomTextarea";
import {Product} from "../../utils/types/common.types";
import {useEffect, useState} from "react";
import axiosInstance from "../../services/api/axiosConfig";
import {API_ENDPOINTS} from "../../services/api/apiEndpoints";
import useApi from "../../hooks/useApi";
import {useParams, useNavigate} from "react-router";
import {toast} from "react-toastify";
import Loading from "../../components/ui/elements/Loading";
import {useBackPage} from "../../hooks/useBackPage";
import EditFileUpload from "../../components/ui/elements/EditFileUpload";

const ProductsSchema = Yup.object().shape({
    name: Yup.string().required("نام محصول الزامی است"),
    descriptions: Yup.string(),
    type_id: Yup.string().required("نوع الزامی است"),
});

function EditEmamiProduct() {
    const backPage = useBackPage();
    const {id} = useParams();
    const navigate = useNavigate();
    const {callApi} = useApi<any>();

    const [categoryTypes, setCategoryTypes] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [initialValues, setInitialValues] = useState({
        name: "",
        descriptions: "",
        category_id: "",
        type_id: "",
        is_special: false,
        is_active: true,
        pictures: [] as Array<{
            file?: File;
            description: string;
            id?: number;
            link?: string;
        }>,
        activated_at: true,
        deleted_images: [] as number[],
    });


    const fetchCategoryTypes = async () => {
        const res = await axiosInstance.get<{ data: any[] }>(
            `${API_ENDPOINTS.TYPES}?category=product_type_emami`
        );
        setCategoryTypes(res.data.data);
    };

    const fetchProduct = async () => {
        try {
            const response = await axiosInstance.get<{ data: Product }>(
                `${API_ENDPOINTS.PRODUCTS}?product_id=${id}`
            );
            const productData = response.data.data;

            setInitialValues({
                name: productData.name || "",
                descriptions: productData.descriptions || "",
                category_id: String(productData.category_id) || "",
                // @ts-ignore
                type_id: String(productData.type_id) || "",
                is_special: productData.is_special || false,
                // @ts-ignore
                is_active: productData.is_active || true,
                activated_at: productData.activated_at ? true : false,
                pictures: productData.pictures?.map((pic) => ({
                    id: pic.id,
                    link: pic.link,
                    description: pic.description || "",
                })),
                deleted_images: [],
            });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchCategoryTypes();
        if (id) {
            fetchProduct();
        }
    }, []);

    const handleSubmit = async (values: any, {setSubmitting}: any) => {
        try {
            const formData = new FormData();

            Object.entries(values).forEach(([key, value]) => {
                if (key !== "pictures" && key !== "deleted_images") {
                    if (value !== null && value !== undefined) {
                        formData.append(key, String(value));
                    }
                }
            });
            if (id) {
                formData.append("product_id", id.toString());
            }
            values.deleted_images.forEach((id: number, index: number) => {
                formData.append(`pictures[${index}][id]`, id.toString());
            });

            values.pictures.forEach((fileObj: any, index: number) => {
                if (fileObj.file) {
                    formData.append(`pictures[${index}][image]`, fileObj.file);
                    formData.append(
                        `pictures[${index}][description]`,
                        fileObj.description || ""
                    );
                }
            });
            if (values.is_active) {
                formData.append("activated_at", true.toString());
            } else {
                formData.append("activated_at", false.toString());
            }
            await callApi("post", `${API_ENDPOINTS.EDIT_EMAMI}`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            toast.success("محصول با موفقیت ویرایش شد.");
            const currentCategory = new URLSearchParams(window.location.search).get(
                "category"
            );
            navigate(
                `/products?page=${backPage}${
                    currentCategory ? `&category=${currentCategory}` : ""
                }`
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Layout>
            <h1 className="text-xl font-bold mb-2">ویرایش کردن محصول سکه امامی</h1>
            <p className="text-gray-500 mb-6">
                محصولاتی که در فروشگاه شما قابل دسترسی هستند در اینجا ویرایش می‌شوند
            </p>

            <div className="md:px-20">
                <div className="mx-auto bg-white p-6 rounded-lg shadow-md">
                    <h1 className="text-xl font-bold mb-8">اطلاعات محصول</h1>
                    {!isLoading ? (
                        <Formik
                            initialValues={initialValues}
                            validationSchema={ProductsSchema}
                            onSubmit={handleSubmit}
                            enableReinitialize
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
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                نوع
                                            </label>
                                            <CustomSelect name="type_id">
                                                <option value="">انتخاب نوع</option>
                                                {categoryTypes.map((category) => (
                                                    <option value={category?.id}>{category?.name}</option>
                                                ))}
                                            </CustomSelect>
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
                                            <EditFileUpload
                                                onFilesChange={(files) =>
                                                    setFieldValue("pictures", files)
                                                }
                                                initialFiles={initialValues.pictures.filter(
                                                    (p) => !p.file && p.link
                                                )}
                                                onDeleteImage={(id) => {

                                                    setFieldValue("deleted_images", [
                                                        ...values.deleted_images,
                                                        id,
                                                    ]);
                                                    setFieldValue(
                                                        "pictures",
                                                        values.pictures.filter((p) => p.id !== id)
                                                    );
                                                }}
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
                                        {isSubmitting ? "در حال ثبت..." : "ویرایش محصول"}
                                    </button>
                                </Form>
                            )}
                        </Formik>
                    ) : (
                        <div className="flex justify-center items-center h-64">
                            <Loading/>
                        </div>
                    )}
                </div>
                {" "}
            </div>
        </Layout>
    );
}

export default EditEmamiProduct;
