/* eslint-disable @typescript-eslint/no-explicit-any */
import Layout from "../../components/shared/Layout";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import CustomInput from "../../components/ui/elements/CustomInput";
import ToggleSwitch from "../../components/ui/elements/ToggleSwitch";
import useApi from "../../hooks/useApi";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import moment from "jalali-moment";
import axiosInstance from "../../services/api/axiosConfig";
import CustomSelect from "../../components/ui/elements/CustomSelect";
import PriceInput from "../../components/ui/elements/PriceInput";
import Loading from "../../components/ui/elements/Loading";
import { useBackPage } from "../../hooks/useBackPage";
import { API_BASE_URL } from "../../utils/constants";

// بهبود شده: ولیدیشن تمیزتر و کاملتر
const DiscountSchema = Yup.object().shape({
  name: Yup.string()
    .required("نام تخفیف الزامی است")
    .min(3, "نام باید حداقل 3 کاراکتر باشد")
    .max(100, "نام نمی‌تواند بیش از 100 کاراکتر باشد"),

  code: Yup.string()
    .required("کد تخفیف الزامی است")
    .min(3, "کد باید حداقل 3 کاراکتر باشد")
    .max(50, "کد نمی‌تواند بیش از 50 کاراکتر باشد")
    .matches(
      /^[A-Za-z0-9-_]+$/,
      "کد تخفیف فقط می‌تواند شامل حروف لاتین، اعداد و خط تیره یا زیرخط باشد"
    ),

  minimum_price: Yup.number()
    .required("حداقل قیمت الزامی است")
    .min(0, "حداقل قیمت نمی‌تواند منفی باشد")
    .integer("حداقل قیمت باید عدد صحیح باشد"),

  usage_limit: Yup.number()
    .required("محدودیت استفاده الزامی است")
    .min(1, "حداقل تعداد استفاده 1 است")
    .max(10000, "حداکثر تعداد استفاده 10000 است")
    .integer("محدودیت استفاده باید عدد صحیح باشد"),

  discount_type_id: Yup.string().required("نوع تخفیف الزامی است"),

  discount_value: Yup.number()
    .required("میزان تخفیف الزامی است")
    .when("discount_type_id", ([discountTypeId], schema) => {
      if (discountTypeId === "17") {
        return schema
          .min(1, "حداقل تخفیف 1% است")
          .max(100, "حداکثر تخفیف 100% است")
          .integer("درصد تخفیف باید عدد صحیح باشد");
      } else {
        return schema
          .min(1000, "حداقل تخفیف 1000 ریال است")
          .integer("مبلغ تخفیف باید عدد صحیح باشد");
      }
    }),

  starts_at: Yup.string().required("تاریخ شروع الزامی است"),
  expires_at: Yup.string().required("تاریخ انقضا الزامی است"),
  activated_at: Yup.boolean().default(true),

  // ولیدیشن برای محصولات انتخابی
  products: Yup.array()
    .of(Yup.number().positive("شناسه محصول باید مثبت باشد"))
    .min(0, "حداقل یک محصول انتخاب کنید یا هیچ محصولی انتخاب نکنید")
    .max(100, "حداکثر 100 محصول می‌توانید انتخاب کنید"),
});

function EditDiscount() {
  const backPage = useBackPage();
  const navigate = useNavigate();
  const { id } = useParams();
  const { callApi, isLoading } = useApi<any>();
  const [discountTypes, setDiscountTypes] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<number[]>([]);
  const [initialValues, setInitialValues] = useState({
    name: "",
    code: "",
    minimum_price: "",
    usage_limit: "",
    discount_type_id: "17",
    discount_value: "",
    starts_at: "",
    expires_at: "",
    activated_at: true,
    products: [],
  });

  const p2e = (es: string): string =>
    es.replace(/[۰-۹]/g, (d) =>
      String.fromCharCode("۰۱۲۳۴۵۶۷۸۹".indexOf(d) + 48)
    );

  // دریافت انواع تخفیف
  const fetchDiscountTypes = async () => {
    try {
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.TYPES}?category=discount_type`
      );
      setDiscountTypes(response.data.data);
    } catch (error) {
      console.log("خطا در دریافت انواع تخفیف.");
    }
  };

  // دریافت لیست محصولات
  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const response = await axiosInstance.get(
        `${API_BASE_URL}/v1/admin/products?paginate=100&page=1`
      );
      setProducts(response.data.data.data || []);
    } catch (error) {
      console.log("خطا در دریافت لیست محصولات.");
    } finally {
      setLoadingProducts(false);
    }
  };

  // دریافت اطلاعات تخفیف
  const fetchDiscount = async () => {
    try {
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.DISCOUNTS}/show?discount_id=${id}`
      );
      const discountData = response.data.data;

      // استخراج محصولات انتخاب شده از داده‌های تخفیف
      const discountProducts = discountData.products || [];
      const productIds = discountProducts.map((product: any) => product.id);

      setSelectedProducts(productIds);

      setInitialValues({
        name: discountData.name,
        code: discountData.code,
        minimum_price: parseInt(discountData.minimum_price).toString(),
        usage_limit: discountData.usage_limit.toString(),
        discount_type_id: discountData.discount_type_id.toString(),
        discount_value: parseInt(discountData.discount_value).toString(),
        starts_at: moment(discountData.starts_at).format("jYYYY/jMM/jDD"),
        expires_at: moment(discountData.expires_at).format("jYYYY/jMM/jDD"),
        activated_at: discountData.activated_at ? true : false,
        products: productIds,
      });
    } catch (error) {
      console.log("خطا در دریافت اطلاعات تخفیف.");
    }
  };

  useEffect(() => {
    fetchDiscountTypes();
    fetchProducts();
    if (id) {
      fetchDiscount();
    }
  }, [id]);

  // مدیریت انتخاب/لغو انتخاب محصول
  const handleProductToggle = (productId: number, setFieldValue: any) => {
    const updatedProducts = selectedProducts.includes(productId)
      ? selectedProducts.filter((id) => id !== productId)
      : [...selectedProducts, productId];

    setSelectedProducts(updatedProducts);
    setFieldValue("products", updatedProducts);
  };

  // انتخاب همه محصولات
  const handleSelectAllProducts = (setFieldValue: any) => {
    if (selectedProducts.length === products.length) {
      // اگر همه انتخاب شده‌اند، همه را لغو انتخاب کن
      setSelectedProducts([]);
      setFieldValue("products", []);
    } else {
      // همه محصولات را انتخاب کن
      const allProductIds = products.map((product) => product.id);
      setSelectedProducts(allProductIds);
      setFieldValue("products", allProductIds);
    }
  };

  const handleSubmit = async (values: any, { setSubmitting }: any) => {
    try {
      const payload = {
        ...values,
        discount_value: parseInt(values.discount_value),
        minimum_price: parseInt(values.minimum_price),
        usage_limit: parseInt(values.usage_limit),
        activated_at: values.activated_at.toString(),
        id: id,
        starts_at: moment(p2e(values.starts_at), "jYYYY/jMM/jDD").format(
          "YYYY-MM-DD"
        ),
        expires_at: moment(p2e(values.expires_at), "jYYYY/jMM/jDD").format(
          "YYYY-MM-DD"
        ),
        // تبدیل آرایه محصولات به فرمت مورد نظر
        products: selectedProducts.map((id) => ({ id })),
      };

      await callApi(
        "put",
        `${API_ENDPOINTS.DISCOUNTS}?discount_id=${id}`,
        payload
      );

      toast.success("تخفیف با موفقیت ویرایش شد.");
      navigate(`/discounts?page=${backPage}`);
    } catch (error) {
      console.log("خطا در ویرایش تخفیف.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">ویرایش تخفیف</h1>
      <p className="text-gray-500 mb-6">ویرایش اطلاعات تخفیف‌های فروشگاه شما</p>

      <div className="md:px-20">
        <div className="mx-auto bg-white p-6 rounded-lg shadow-md">
          <h1 className="text-xl font-bold mb-8">اطلاعات تخفیف</h1>

          {initialValues.name ? (
            <Formik
              initialValues={initialValues}
              validationSchema={DiscountSchema}
              onSubmit={handleSubmit}
              enableReinitialize
            >
              {({ isSubmitting, values, errors, touched, setFieldValue }) => (
                <Form>
                  <div className="grid grid-cols-12 gap-4 mb-5">
                    <div className="md:col-span-6 col-span-12">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        نام تخفیف
                      </label>
                      <CustomInput
                        name="name"
                        placeholder="مثال: تخفیف تابستانه"
                        className="w-full"
                      />
                      {touched.name && errors.name && (
                        <div className="mt-1 text-sm text-red-600">
                          {errors.name}
                        </div>
                      )}
                    </div>
                    <div className="md:col-span-6 col-span-12">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        کد تخفیف
                      </label>
                      <CustomInput
                        name="code"
                        placeholder="مثال: SUMMER2025"
                        className="w-full"
                        dir="ltr"
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                          const value = e.target.value.toUpperCase();
                          if (/^[A-Za-z0-9-_]*$/.test(value)) {
                            setFieldValue("code", value);
                          }
                        }}
                      />
                      {touched.code && errors.code && (
                        <div className="mt-1 text-sm text-red-600">
                          {errors.code}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-4 mb-5">
                    <div className="md:col-span-3 col-span-12">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        حداقل قیمت (ریال)
                      </label>
                      <PriceInput
                        name="minimum_price"
                        type="text"
                        placeholder="مثال: 100000"
                        className="w-full"
                        dir="ltr"
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                          const value = e.target.value;
                          if (/^\d*$/.test(value)) {
                            setFieldValue("minimum_price", value);
                          }
                        }}
                      />
                      {touched.minimum_price && errors.minimum_price && (
                        <div className="mt-1 text-sm text-red-600">
                          {errors.minimum_price}
                        </div>
                      )}
                    </div>
                    <div className="md:col-span-3 col-span-12">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        محدودیت استفاده
                      </label>
                      <CustomInput
                        name="usage_limit"
                        type="number"
                        placeholder="مثال: 100"
                        className="w-full"
                        dir="ltr"
                      />
                      {touched.usage_limit && errors.usage_limit && (
                        <div className="mt-1 text-sm text-red-600">
                          {errors.usage_limit}
                        </div>
                      )}
                    </div>
                    <div className="md:col-span-3 col-span-12">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        تاریخ شروع
                      </label>
                      <DatePicker
                        calendar={persian}
                        locale={persian_fa}
                        value={values.starts_at}
                        onChange={(value) => {
                          const formattedDate =
                            value?.format("YYYY/MM/DD") || "";
                          setFieldValue("starts_at", formattedDate);
                        }}
                        calendarPosition="bottom-center"
                        placeholder="YY/MM/DD"
                        inputClass={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                          touched.starts_at && errors.starts_at
                            ? "border-red-500"
                            : "border-gray-300"
                        }`}
                      />
                      {touched.starts_at && errors.starts_at && (
                        <div className="mt-1 text-sm text-red-600">
                          {errors.starts_at}
                        </div>
                      )}
                    </div>
                    <div className="md:col-span-3 col-span-12">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        تاریخ انقضا
                      </label>
                      <DatePicker
                        calendar={persian}
                        locale={persian_fa}
                        value={values.expires_at}
                        onChange={(value) => {
                          const formattedDate =
                            value?.format("YYYY/MM/DD") || "";
                          setFieldValue("expires_at", formattedDate);
                        }}
                        calendarPosition="bottom-center"
                        placeholder="YY/MM/DD"
                        inputClass={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                          touched.expires_at && errors.expires_at
                            ? "border-red-500"
                            : "border-gray-300"
                        }`}
                      />
                      {touched.expires_at && errors.expires_at && (
                        <div className="mt-1 text-sm text-red-600">
                          {errors.expires_at}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-4 mb-5">
                    <div className="md:col-span-4 col-span-12">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        انتخاب نوع تخفیف
                      </label>
                      <CustomSelect
                        name="discount_type_id"
                        onChange={(e) => {
                          setFieldValue("discount_type_id", e.target.value);
                          setFieldValue("discount_value", "");
                        }}
                      >
                        {discountTypes.map((type) => (
                          <option key={type.id} value={type.id}>
                            {type.name}
                          </option>
                        ))}
                      </CustomSelect>
                    </div>
                    <div className="md:col-span-4 col-span-12">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {values.discount_type_id == "17"
                          ? "درصد تخفیف"
                          : "مبلغ تخفیف (ریال)"}
                      </label>
                      <PriceInput
                        name="discount_value"
                        type="text"
                        placeholder={
                          values.discount_type_id == "17"
                            ? "مثال: 20"
                            : "مثال: 5000"
                        }
                        className="w-full"
                        dir="ltr"
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                          const value = e.target.value;
                          if (/^\d*$/.test(value)) {
                            setFieldValue("discount_value", value);
                          }
                        }}
                      />
                      {touched.discount_value && errors.discount_value && (
                        <div className="mt-1 text-sm text-red-600">
                          {errors.discount_value}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* بخش مدیریت محصولات */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <label className="block text-sm font-medium text-gray-700">
                        مدیریت محصولات تخفیف
                        <span className="text-xs text-gray-500 mr-2">
                          (در صورت انتخاب نکردن، تخفیف روی همه محصولات اعمال
                          می‌شود)
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => handleSelectAllProducts(setFieldValue)}
                        className="px-4 py-2 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                        disabled={loadingProducts}
                      >
                        {selectedProducts.length === products.length
                          ? "لغو انتخاب همه"
                          : "انتخاب همه"}
                      </button>
                    </div>

                    {loadingProducts ? (
                      <div className="text-center py-4">
                        <div className="text-gray-500">
                          در حال بارگذاری محصولات...
                        </div>
                      </div>
                    ) : (
                      <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-lg p-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                          {products.map((product) => (
                            <div
                              key={product.id}
                              className={`flex items-center space-x-3 p-2 border rounded-md transition-colors ${
                                selectedProducts.includes(product.id)
                                  ? "border-blue-300 bg-blue-50"
                                  : "border-gray-100 hover:bg-gray-50"
                              }`}
                            >
                              <input
                                type="checkbox"
                                id={`product-${product.id}`}
                                checked={selectedProducts.includes(product.id)}
                                onChange={() =>
                                  handleProductToggle(product.id, setFieldValue)
                                }
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                              />
                              <label
                                htmlFor={`product-${product.id}`}
                                className="flex-1 text-sm text-gray-700 cursor-pointer"
                              >
                                {product.name}
                              </label>
                            </div>
                          ))}
                        </div>

                        {products.length === 0 && (
                          <div className="text-center py-4 text-gray-500">
                            هیچ محصولی یافت نشد
                          </div>
                        )}
                      </div>
                    )}

                    {selectedProducts.length > 0 && (
                      <div className="mt-2 text-sm text-gray-600">
                        {selectedProducts.length} محصول انتخاب شده
                      </div>
                    )}

                    {touched.products && errors.products && (
                      <div className="mt-1 text-sm text-red-600">
                        {errors.products}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center mb-8">
                    <ToggleSwitch
                      checked={values.activated_at ? true : false}
                      onChange={() =>
                        setFieldValue("activated_at", !values.activated_at)
                      }
                      label={`وضعیت: ${
                        values.activated_at ? "فعال" : "غیرفعال"
                      }`}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || isLoading}
                    className="bg-[#a27a25] text-white py-2 px-4 rounded-md gold-btn disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting || isLoading
                      ? "در حال ذخیره..."
                      : "ذخیره تغییرات"}
                  </button>
                </Form>
              )}
            </Formik>
          ) : isLoading ? (
            <div className="flex justify-center items-center h-64">
              <Loading />
            </div>
          ) : (
            ""
          )}
        </div>
      </div>
    </Layout>
  );
}

export default EditDiscount;
