// @ts-nocheck
import {useState} from "react";
import {Formik, Form} from "formik";
import * as Yup from "yup";
import Layout from "../../components/shared/Layout";
import useApi from "../../hooks/useApi";
import {API_ENDPOINTS} from "../../services/api/apiEndpoints";
import {toast} from "react-toastify";
import {useNavigate} from "react-router";
import {
    IncreaseStockRequest,
    Product,
} from "../../services/dto/warehouse.dto";
import CustomInput from "../../components/ui/elements/CustomInput";
import PriceInput from "../../components/ui/elements/PriceInput";
import ProductSelector from "../../components/warehouse/ProductSelector";
import {TrendingUp} from "lucide-react";
import {useWarehouseStock} from "../../hooks/useWarehouseStock";
import ProductStockInfo from "../../components/warehouse/ProductStockInfo";

const validationSchema = Yup.object({
    product_id: Yup.number().required("انتخاب محصول الزامی است"),
    quantity: Yup.number().required("تعداد الزامی است"),
    description: Yup.string(),
});

function WarehouseIncreaseStock() {
    const {callApi, isLoading} = useApi();
    const navigate = useNavigate();
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const {
        wholesaleStock,
        retailStock,
        loading: stockLoading,
    } = useWarehouseStock(selectedProduct?.id || null, true);
    const handleSubmit = async (
        values: IncreaseStockRequest,
        {resetForm}: { resetForm: () => void }
    ) => {
        const response = await callApi(
            "post",
            API_ENDPOINTS.WAREHOUSE_INCREASE_STOCK,
            values
        );

        if (response?.success) {
            toast.success("موجودی با موفقیت افزایش یافت.");
            resetForm();
            setSelectedProduct(null);
        }
    };

    return (
        <Layout>
            <div className="mx-auto">
                <div className="mb-6">
                    <h1 className="text-xl font-bold mb-2">افزایش موجودی عمده</h1>
                    <p className="text-gray-500">افزایش موجودی محصول در گاوصندوق عمده</p>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md">
                    <Formik
                        initialValues={{
                            product_id: 0,
                            quantity: 0,
                            description: "",
                        }}
                        validationSchema={validationSchema}
                        onSubmit={handleSubmit}
                    >
                        {({setFieldValue, values, errors, touched}) => (
                            <Form className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        انتخاب محصول *
                                    </label>
                                    <ProductSelector
                                        filterWithPName
                                        selectedProduct={selectedProduct}
                                        onProductSelect={(product) => {
                                            setSelectedProduct(product);
                                            setFieldValue(
                                                "product_id",
                                                product?.id || product?.product_id
                                            );
                                        }}
                                        useProductsAPI={true}
                                    />
                                    {touched.product_id && errors.product_id && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.product_id}
                                        </p>
                                    )}
                                </div>
                                {selectedProduct && (
                                    <ProductStockInfo
                                        product={selectedProduct}
                                        warehouseStock={wholesaleStock}
                                        inventoryStock={retailStock}
                                        loading={stockLoading}
                                    />
                                )}

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        تعداد افزایش *
                                    </label>
                                    <PriceInput
                                        className="w-full"
                                        name="quantity"
                                        placeholder="تعداد مورد نظر را وارد کنید"
                                    />
                                    {touched.quantity && errors.quantity && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.quantity}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        توضیحات
                                    </label>
                                    <CustomInput
                                        className="w-full"
                                        name="description"
                                        placeholder="توضیحات اختیاری..."
                                    />
                                </div>

                                <div className="bg-green-50 border border-green-200 rounded-md p-4">
                                    <div className="flex">
                                        <div className="flex-shrink-0">
                                            <TrendingUp className="h-5 w-5 text-green-400"/>
                                        </div>
                                        <div className="mr-3">
                                            <h3 className="text-sm font-medium text-green-800">
                                                اطلاعات
                                            </h3>
                                            <p className="mt-2 text-sm text-green-700">
                                                با انجام این عملیات، موجودی گاوصندوق عمده افزایش خواهد
                                                یافت.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-end space-x-4 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => navigate("/warehouse")}
                                        className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                                    >
                                        انصراف
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isLoading}
                                        className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#a27a25] hover:bg-[#8a6420] disabled:opacity-50"
                                    >
                                        {isLoading ? "در حال پردازش..." : "افزایش موجودی"}
                                    </button>
                                </div>
                            </Form>
                        )}
                    </Formik>
                </div>
            </div>
        </Layout>
    );
}

export default WarehouseIncreaseStock;
