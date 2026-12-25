/* eslint-disable @typescript-eslint/no-explicit-any */
//@ts-nocheck
import { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout";
import * as Yup from "yup";
import { Form, Formik } from "formik";
import CustomInput from "../../components/ui/elements/CustomInput";
import axiosInstance from "../../services/api/axiosConfig";
import useApi from "../../hooks/useApi";
import { Inventory } from "../../utils/types/common.types";
import Select from "react-select";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import useDebounce from "../../hooks/useDebounce";
import CustomTextarea from "../../components/ui/elements/CustomTextarea";
import { TrashIcon } from "../../components/ui/icons";
import Loading from "../../components/ui/elements/Loading";

interface TempItem {
  product_id: number;
  quantity: number;
  descriptions: string;
  product_name: string;
  stock: number;
}

const InventorySchema = Yup.object().shape({
  quantity: Yup.number().required("تعداد محصول الزامی است").min(1),
  product_id: Yup.number().required("انتخاب محصول الزامی است"),
  descriptions: Yup.string(),
});

function InventoryIncrease() {
  const { callApi } = useApi<Inventory>();
  const [products, setProducts] = useState<any[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [tempItems, setTempItems] = useState<TempItem[]>([]);
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  const fetchProducts = async (searchValue: string) => {
    try {
      setLoadingProducts(true);
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.PRODUCTS}?search=${searchValue}`
      );
      setProducts(
        response.data.data.map((product: any) => ({
          value: product.id,
          label: product.name,
          stock: product.stock.current_stock,
        }))
      );
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    if (debouncedSearchTerm) {
      fetchProducts(debouncedSearchTerm);
    }
  }, [debouncedSearchTerm]);

  useEffect(() => {
    fetchProducts("");
  }, []);

  const handleAddItem = (values: any, { resetForm }: any) => {
    const selectedProduct = products.find((p) => p.value === values.product_id);

    if (!selectedProduct) {
      toast.error("محصول انتخاب شده معتبر نیست.");
      return;
    }

    const existingIndex = tempItems.findIndex(
      (item) => item.product_id === values.product_id
    );

    if (existingIndex !== -1) {
      // اگر محصول تکراری بود، تعدادش رو اضافه کن
      const updatedItems = [...tempItems];
      updatedItems[existingIndex].quantity += Number(values.quantity);
      setTempItems(updatedItems);
    } else {
      const newItem: TempItem = {
        product_id: values.product_id,
        quantity: Number(values.quantity),
        descriptions: values.descriptions,
        product_name: selectedProduct.label,
        stock: selectedProduct.stock,
      };
      setTempItems([...tempItems, newItem]);
    }

    resetForm();
  };

  const handleRemoveItem = (index: number) => {
    const newItems = [...tempItems];
    newItems.splice(index, 1);
    setTempItems(newItems);
  };

  const handleQuantityChange = (index: number, newQuantity: number) => {
    if (newQuantity < 1) return;

    const newItems = [...tempItems];
    newItems[index].quantity = newQuantity;
    setTempItems(newItems);
  };

  const handleSubmitAll = async () => {
    if (tempItems.length === 0) {
      toast.error("هیچ کالایی برای ثبت وجود ندارد.");
      return;
    }

    await callApi("post", `${API_ENDPOINTS.INVENTORIES}/increase`, {
      items: tempItems.map((item) => ({
        product_id: item.product_id,
        quantity: Number(item.quantity),
        descriptions: item.descriptions,
      })),
    });

    toast.success("موجودی با موفقیت ثبت شد.");
    setTempItems([]);
  };

  const totalQuantity = tempItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">انتقال عمده به خرده</h1>
      <p className="text-gray-500 mb-6">
        در اینجا می توانید محصولات خود را از گاوصندوق عمده به خرده اضافه کنید
      </p>
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <Formik
          initialValues={{
            quantity: 1,
            product_id: null,
            descriptions: "",
          }}
          validationSchema={InventorySchema}
          onSubmit={handleAddItem}
        >
          {({ values, setFieldValue, isSubmitting }) => (
            <Form className="grid grid-cols-1 md:grid-cols-5 gap-4 items-start">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  نام محصول
                </label>
                <Select
                  options={products}
                  isLoading={loadingProducts}
                  onInputChange={(inputValue) => setSearchTerm(inputValue)}
                  onChange={(selectedOption) =>
                    setFieldValue("product_id", selectedOption?.value || null)
                  }
                  value={products.find((p) => p.value == values.product_id)}
                  getOptionLabel={(option) => option.label}
                  getOptionValue={(option) => option.value}
                  placeholder="جستجوی محصول..."
                  className="text-right"
                  noOptionsMessage={() =>
                    loadingProducts ? <Loading /> : "محصولی یافت نشد"
                  }
                  loadingMessage={() => <Loading />}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  تعداد
                </label>
                <CustomInput
                  name="quantity"
                  type="number"
                  placeholder="تعداد"
                  className="w-full"
                  value={values.quantity}
                  onChange={(e) => setFieldValue("quantity", e.target.value)}
                  min="1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  توضیحات
                </label>
                <CustomTextarea
                  name="descriptions"
                  placeholder="توضیحات را وارد کنید..."
                  className="w-full"
                  value={values.descriptions}
                  onChange={(e) =>
                    setFieldValue("descriptions", e.target.value)
                  }
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#a27a25] text-white py-2 px-4 rounded-md mt-8 mr-4 gold-btn"
                >
                  افزودن به لیست
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
      {tempItems.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <div className="mt-8">
            <h2 className="text-xl font-semibold mb-4">لیست ورودی</h2>
            <div className="overflow-x-auto hide-scrollbar">
              <table className="min-w-full bg-white">
                <thead>
                  <tr>
                    <th className="py-2 px-4 border-b border-gray-300">ردیف</th>
                    <th className="py-2 px-4 border-b border-gray-300">
                      نام محصول
                    </th>
                    <th className="py-2 px-4 border-b border-gray-300">
                      موجودی فعلی
                    </th>
                    <th className="py-2 px-4 border-b border-gray-300">
                      تعداد
                    </th>
                    <th className="py-2 px-4 border-b border-gray-300">
                      عملیات
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {tempItems.map((item, index) => (
                    <tr key={index}>
                      <td className="py-2 px-4 border-b border-gray-300 text-center">
                        {index + 1}
                      </td>
                      <td className="py-2 px-4 border-b border-gray-300 text-center">
                        {item.product_name}
                      </td>
                      <td className="py-2 px-4 border-b border-gray-300 text-center">
                        {item.stock}
                      </td>
                      <td className="py-2 px-4 border-b border-gray-300 text-center">
                        <div className="flex items-center justify-center">
                          <button
                            onClick={() =>
                              handleQuantityChange(index, item.quantity + 1)
                            }
                            className="w-8 py-1 bg-gray-200 rounded-r"
                          >
                            +
                          </button>
                          <span className="px-4 py-1 bg-gray-100">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              handleQuantityChange(index, item.quantity - 1)
                            }
                            className="w-8 px-2 py-1 bg-gray-200 rounded-l"
                          >
                            -
                          </button>
                        </div>
                      </td>
                      <td className="py-2 px-4 border-b border-gray-300 text-center">
                        <button
                          onClick={() => handleRemoveItem(index)}
                          className=""
                        >
                          <TrashIcon />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <p className="font-semibold">جمع کل کالا: {totalQuantity}</p>
            </div>
            <div className="mt-6">
              <button
                onClick={handleSubmitAll}
                className="bg-green-500 text-white py-2 px-6 rounded-md hover:bg-green-600"
              >
                ثبت نهایی
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

export default InventoryIncrease;
