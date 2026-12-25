import { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Pagination from "../../components/shared/Pagination";
import { Category, Product } from "../../utils/types/common.types";
import { useSearchParams } from "react-router";
import ProductsTable from "../../components/products/ProductsTable";
import ProductsFilters from "../../components/products/ProductsFilters";
import axiosInstance from "../../services/api/axiosConfig";
import useDebounce from "../../hooks/useDebounce";
import { toast } from "react-toastify";

function ProductsList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1");
  const initialCategory = searchParams.get("category") || "";
  const [currentPage, setCurrentPage] = useState(initialPage);
  const { paginatedData, isLoading, callApi } = useApi<Product>();
  const [initialLoad, setInitialLoad] = useState(true);

  const [filters, setFilters] = useState({
    name: "",
    is_activated: null as boolean | null,
    minPrice: "",
    maxPrice: "",
    fineness: "",
    weight: "",
    is_available: "",
    is_special: null as boolean | null,
  });
  const debouncedName = useDebounce(filters.name, 1000);
  const debouncedFineness = useDebounce(filters.fineness, 1000);
  const debouncedWeight = useDebounce(filters.weight, 1000);
  const debouncedMinPrice = useDebounce(filters.minPrice, 1000);
  const debouncedMaxPrice = useDebounce(filters.maxPrice, 1000);

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] =
    useState<string>(initialCategory);

  const fetchCategories = async () => {
    const response = await axiosInstance.get<{
      data: Category[];
    }>(`${API_ENDPOINTS.CATEGORIES}?is_activated=true`);
    setCategories(response?.data?.data);
  };

  const fetchProducts = async (page: number = 1) => {
    let url = `${API_ENDPOINTS.PRODUCTS}?paginate=15&page=${page}`;

    if (debouncedName) url += `&name=${debouncedName}`;
    if (selectedCategory) url += `&category_id=${selectedCategory}`;
    if (filters.is_activated !== null)
      url += `&is_activated=${filters.is_activated}`;
    if (filters.is_special !== null) url += `&is_special=${filters.is_special}`;
    if (debouncedMinPrice)
      url += `&min_price=${debouncedMinPrice.replace(/,/g, "")}`;
    if (debouncedMaxPrice)
      url += `&max_price=${debouncedMaxPrice.replace(/,/g, "")}`;
    if (debouncedFineness) url += `&fineness=${debouncedFineness}`;
    if (debouncedWeight) url += `&weight=${debouncedWeight}`;
    if (filters.is_available) url += `&is_available=${filters.is_available}`;

    await callApi("get", url, undefined, true);
    setSearchParams({
      page: page.toString(),
      category: selectedCategory,
    });
  };

  useEffect(() => {
    fetchCategories();
    if (initialLoad) {
      fetchProducts(currentPage);
      setInitialLoad(false);
    }
  }, []);

  useEffect(() => {
    if (!initialLoad) {
      fetchProducts(currentPage);
    }
  }, [currentPage, selectedCategory]);

  useEffect(() => {
    if (!initialLoad) {
      setCurrentPage(1);
      fetchProducts(1);
    }
  }, [
    debouncedName,
    debouncedFineness,
    debouncedWeight,
    debouncedMinPrice,
    debouncedMaxPrice,
  ]);

  useEffect(() => {
    if (!initialLoad) {
      setCurrentPage(1);
      fetchProducts(1);
    }
  }, [filters.is_activated, filters.is_special, filters.is_available]);
  const handlePageChange = async (page: number) => {
    setCurrentPage(page);
  };

  const handleFilterChange = (name: string, value: string | boolean | null) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleCategorySelect = (categoryId: string) => {
    const newCategory = categoryId === selectedCategory ? "" : categoryId;
    setSelectedCategory(newCategory);
    setSearchParams({
      page: currentPage.toString(),
      category: newCategory,
    });
  };

  const handleDeleteProduct = async (productId: number) => {
    await callApi("delete", `${API_ENDPOINTS.PRODUCTS}?id=${productId}`);
    await fetchProducts(currentPage);
    toast.success("حذف محصول با موفقیت انجام شد.");
  };

  const handleToggleStatus = async (productId: number) => {
    const product = paginatedData?.data?.find((p) => p.id === productId);
    if (product) {
      await callApi("patch", `${API_ENDPOINTS.PRODUCTS}/${productId}`, {
        is_special: !product.is_special,
      });
      await fetchProducts(currentPage);
    }
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">لیست محصولات</h1>
      <p className="text-gray-500 mb-6">مدیریت محصولات فروشگاه</p>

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
              مشاهده محصول
            </div>
          </div>

          {categories.map(
            (category) =>
              category?.type?.slug !== "category_type_melted" && (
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
                    مشاهده محصول
                  </div>
                </div>
              )
          )}
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md">
        <ProductsFilters
          filters={filters}
          onFilterChange={handleFilterChange}
        />
        <ProductsTable
          products={paginatedData?.data || []}
          onDeleteProduct={handleDeleteProduct}
          onToggleStatus={handleToggleStatus}
          isLoading={isLoading}
          selectedCategory={selectedCategory}
        />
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

export default ProductsList;
