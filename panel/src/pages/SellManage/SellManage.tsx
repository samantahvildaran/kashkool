import { useEffect, useState, useRef } from "react";
import Layout from "../../components/shared/Layout";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Pagination from "../../components/shared/Pagination";
import { Category, Product } from "../../utils/types/common.types";
import { useSearchParams } from "react-router";
import axiosInstance from "../../services/api/axiosConfig";

function SellManage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1", 10);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const { paginatedData, isLoading, callApi } = useApi<Product>();
  const [updatingProductId, setUpdatingProductId] = useState<number | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  // Ref برای نگهداری آخرین callApi بدون ایجاد لوپ
  const callApiRef = useRef(callApi);
  useEffect(() => {
    callApiRef.current = callApi;
  }, [callApi]);

  const fetchCategories = async () => {
    const response = await axiosInstance.get<{
      data: Category[];
    }>(`${API_ENDPOINTS.CATEGORIES}/sme-coin?is_activated=true`);
    // فیلتر دسته‌بندی‌ها بر اساس type.slug
    const filteredCategories = response?.data?.data
    setCategories(filteredCategories);
  };

  // حالا فقط به currentPage و selectedCategory وابسته هستیم
  useEffect(() => {
    const fetchProducts = async () => {
      let url = `${API_ENDPOINTS.PRODUCTS}?paginate=15&page=${currentPage}&only_sme_coin=1`;
      if (selectedCategory) url += `&category_id=${selectedCategory}`;
      await callApiRef.current("get", url, undefined, true);
    };

    fetchProducts();
  }, [currentPage, selectedCategory]); // فقط این دوتا! هیچ لوپی نمیشه

  useEffect(() => {
    fetchCategories();
  }, []);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setSearchParams({
      page: page.toString(),
      category: selectedCategory,
    });
  };

  // تابع کمکی برای ریفرش لیست (با آخرین callApi)
  const refreshProducts = async () => {
    let url = `${API_ENDPOINTS.PRODUCTS}?paginate=15&page=${currentPage}`;
    if (selectedCategory) url += `&category_id=${selectedCategory}`;
    await callApiRef.current("get", url, undefined, true);
  };

  const handleToggleSellable = async (product: Product) => {
    setUpdatingProductId(product.id);
    try {
      const newSellableValue = product.sellable === 1 ? 0 : 1;
      await callApi("post", API_ENDPOINTS.PRODUCTS_SELL_MANAGE, {
        product_id: product.id,
        sellable: newSellableValue,
        buyable: product.buyable,
      });
      await refreshProducts();
    } catch (error) {
      console.error("Error updating sellable:", error);
    } finally {
      setUpdatingProductId(null);
    }
  };

  const handleToggleBuyable = async (product: Product) => {
    setUpdatingProductId(product.id);
    try {
      const newBuyableValue = product.buyable === 1 ? 0 : 1;
      await callApi("post", API_ENDPOINTS.PRODUCTS_SELL_MANAGE, {
        product_id: product.id,
        buyable: newBuyableValue,
        sellable: product.sellable,
      });
      await refreshProducts();
    } catch (error) {
      console.error("Error updating buyable:", error);
    } finally {
      setUpdatingProductId(null);
    }
  };

  const handleToggleBoth = async (product: Product) => {
    setUpdatingProductId(product.id);
    try {
      const newValue = product.sellable === 0 && product.buyable === 0 ? 1 : 0;
      await callApi("post", API_ENDPOINTS.PRODUCTS_SELL_MANAGE, {
        product_id: product.id,
        sellable: newValue,
        buyable: newValue,
      });
      await refreshProducts();
    } catch (error) {
      console.error("Error updating both:", error);
    } finally {
      setUpdatingProductId(null);
    }
  };

  const handleCategorySelect = (categoryId: string) => {
    const newCategory = categoryId === selectedCategory ? "" : categoryId;
    setSelectedCategory(newCategory);
    setCurrentPage(1);
    setSearchParams({
      page: "1",
      category: newCategory,
    });
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">مدیریت فروش محصولات</h1>
      <p className="text-gray-500 mb-6">
        مدیریت وضعیت وضعیت خرید و فروش محصولات (سکه بانکی و شمش نقره)
      </p>

      <div className="bg-white p-4 rounded-lg shadow-md mb-4">
        <h2 className="text-lg font-semibold mb-3">دسته‌بندی‌ها</h2>
        <div className="flex items-center gap-4 whitespace-nowrap overflow-x-auto custom-scrollbar pb-4 md:max-w-[75vw]">
          <div
            onClick={() => handleCategorySelect("")}
            className={`rounded-lg overflow-hidden border cursor-pointer transition-all min-w-36 ${
              selectedCategory === ""
                ? "border-yellow-500 border-2 bg-blue-50"
                : "border-gray-200 hover:border-blue-300"
            }`}
          >
            <div className="font-medium !text-[#646058] text-center category-card-head flex items-center gap-5 justify-center">
              همه
            </div>
            <div className="text-gray-500 text-sm text-center mt-4 category-card-contebt">
              مشاهده محصولات
            </div>
          </div>

          {categories.map((category) => (
            <div
              key={category.id}
              onClick={() => handleCategorySelect(category.id.toString())}
              className={`rounded-lg overflow-hidden border cursor-pointer transition-all min-w-56 ${
                selectedCategory === category.id.toString()
                  ? "border-yellow-500 border-2 bg-blue-50"
                  : "border-gray-200 hover:border-blue-300"
              }`}
            >
              <div className="font-medium !text-[#646058] text-center category-card-head flex items-center gap-5 justify-center">
                {category.link ? (
                  <img
                    className="max-w-7 max-h-7"
                    src={category.link}
                    alt=""
                  />
                ) : (
                  ""
                )}
                {category.name}
              </div>
              <div className="text-gray-500 text-sm text-center mt-4 category-card-contebt">
                مشاهده محصولات
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md">
        {isLoading && !paginatedData ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            <p className="mt-2 text-gray-600">در حال بارگذاری...</p>
          </div>
        ) : !paginatedData?.data || paginatedData.data.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">محصولی یافت نشد</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    نام محصول
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    دسته‌بندی
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    فروش
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    خرید
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    بستن کامل
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedData.data.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {product.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.category?.name || "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <button
                        onClick={() => handleToggleSellable(product)}
                        disabled={updatingProductId === product.id}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                          product.sellable === 1
                            ? "bg-green-600 text-white hover:bg-green-700"
                            : "bg-red-600 text-white hover:bg-red-700"
                        } ${
                          updatingProductId === product.id
                            ? "opacity-50 cursor-not-allowed"
                            : ""
                        }`}
                      >
                        {updatingProductId === product.id ? (
                          <span className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                        ) : product.sellable === 1 ? (
                          "فعال"
                        ) : (
                          "غیرفعال"
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <button
                        onClick={() => handleToggleBuyable(product)}
                        disabled={updatingProductId === product.id}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                          product.buyable === 1
                            ? "bg-green-600 text-white hover:bg-green-700"
                            : "bg-red-600 text-white hover:bg-red-700"
                        } ${
                          updatingProductId === product.id
                            ? "opacity-50 cursor-not-allowed"
                            : ""
                        }`}
                      >
                        {updatingProductId === product.id ? (
                          <span className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                        ) : product.buyable === 1 ? (
                          "فعال"
                        ) : (
                          "غیرفعال"
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <button
                        onClick={() => handleToggleBoth(product)}
                        disabled={updatingProductId === product.id}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                          product.sellable === 0 && product.buyable === 0
                            ? "bg-gray-600 text-white hover:bg-gray-700"
                            : "bg-blue-600 text-white hover:bg-blue-700"
                        } ${
                          updatingProductId === product.id
                            ? "opacity-50 cursor-not-allowed"
                            : ""
                        }`}
                      >
                        {updatingProductId === product.id ? (
                          <span className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                        ) : product.sellable === 0 && product.buyable === 0 ? (
                          "بسته"
                        ) : (
                          "بستن"
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {paginatedData && (
        <div className="mt-6">
          <Pagination
            currentPage={paginatedData.current_page}
            lastPage={paginatedData.last_page}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </Layout>
  );
}

export default SellManage;