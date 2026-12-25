import { useEffect, useState, useRef, useCallback } from "react";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import axiosInstance from "../../services/api/axiosConfig";
import type { Category, Product } from "../../utils/types/common.types";
import useApi from "../../hooks/useApi";
import ProductCard from "../../components/home/ProductCard";
import MainLayout from "../../components/MainLayout";
import { useSearchParams } from "react-router";
import Loader from "../../components/Loader";
import ProductFilter from "../../components/home/ProductFilter";
import { useAboutUsQuery } from "../../services/query/authQuery";

const ProductsPage = () => {
  const [searchParams] = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [hasMoreProducts, setHasMoreProducts] = useState(true);
  const [Loading, setLoading] = useState(false);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>("");
  const [isSubmit, setIsSubmit] = useState<boolean>(false);
  const [filterParams, setFilterParams] = useState({ name: "", weight: "" });
  const category_id = searchParams.get("category_id");

  const { callApi, isLoading } = useApi<Product>();
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  const productObserver = useRef<IntersectionObserver | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fetchCategories = async () => {
    try {
      const response = await axiosInstance.get<{
        data: Category[];
      }>(`${API_ENDPOINTS.CATEGORIES}?is_activated=true`);
      setCategories(response?.data?.data || []);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const fetchProducts = async (
    pageNumber: number = 1,
    categoryId: string = selectedCategory,
    name: string = filterParams.name,
    weight: string = filterParams.weight
  ) => {
    if (!hasMoreProducts && pageNumber > 1) return;
    if (isLoading) return;

    try {
      let url = `${API_ENDPOINTS.PRODUCTS}?paginate=15&page=${pageNumber}&${
        searchParams.get("type") === "for_sell"
          ? "for_sell=true"
          : searchParams.get("type") === "special"
          ? "is_special=true"
          : ""
      }`;
      if (categoryId) url += `&category_id=${categoryId}`;
      if (name) url += `&name=${name}`;
      if (weight) url += `&weight=${weight}`;

      const response = await callApi("get", url, undefined, true);

      if (response?.data?.data) {
        if (pageNumber === 1) {
          setProducts(response.data.data as Product[]);
          setHasMoreProducts(true);
        } else {
          setProducts((prevProducts) => [
            ...prevProducts,
            ...(response.data.data as Product[]),
          ]);
        }

        if (
          !response.data.data.length ||
          pageNumber >= (response?.data?.last_page || 0)
        ) {
          setHasMoreProducts(false);
        } else {
          setHasMoreProducts(true);
        }
        setLoading(false);
      } else {
        setHasMoreProducts(false);
        setLoading(false);
      }
    } catch (err) {
      console.error("Error fetching products:", err);
      setLoading(false);
      setHasMoreProducts(false);
    }
  };
  const { data: aboutData, isLoading: loadingAboutUsData } = useAboutUsQuery();
  const handleCategorySelect = (categoryId: string) => {
    const newCategory = categoryId === selectedCategory ? "" : categoryId;
    setSelectedCategory(newCategory);
    setPage(1);
    setProducts([]);
    setHasMoreProducts(true);
    fetchProducts(1, newCategory, filterParams.name, filterParams.weight);
  };

  const handleFilter = async (name: string, weight: string) => {
    setIsSubmit(true);
    setFilterParams({ name, weight });
    setPage(1);
    setProducts([]);
    setHasMoreProducts(true);
    await fetchProducts(1, selectedCategory, name, weight);
    setIsSubmit(false);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const lastProductElementRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (isLoading) return;
      if (productObserver.current) productObserver.current.disconnect();

      productObserver.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasMoreProducts) {
            const nextPage = page + 1;
            setPage(nextPage);
            fetchProducts(
              nextPage,
              selectedCategory,
              filterParams.name,
              filterParams.weight
            );
          }
        },
        {
          root: containerRef.current,
          rootMargin: "0px 0px 100px 0px",
          threshold: 0.1,
        }
      );

      if (node) productObserver.current.observe(node);
    },
    [isLoading, hasMoreProducts, page, selectedCategory, filterParams]
  );

  useEffect(() => {
    if (category_id) {
      setSelectedCategory(category_id || "");
    }
    fetchProducts(1, category_id || "");
  }, [category_id]);

  return (
    <MainLayout icon={<div></div>} title="لیست محصولات">
      <div className="p-4 space-y-2 container mx-auto">
        <div className="flex items-center gap-4 whitespace-nowrap overflow-x-auto custom-scrollbar  pb-4 2xl:min-w-36 mb-6">
          {categories.map((category) => (
            <div
              key={category.id}
              onClick={() => {
                handleCategorySelect(category.id.toString());
                setSelectedCategorySlug(category?.type?.slug || "");
              }}
              className={`group relative overflow-hidden rounded-xl cursor-pointer transition-all duration-300 min-w-[160px] flex-shrink-0 ${
                selectedCategory === category.id.toString()
                  ? "bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-400 shadow-lg"
                  : "bg-white hover:bg-gradient-to-br hover:from-gray-50 hover:to-amber-50 border border-gray-200 hover:border-amber-300 hover:shadow-md"
              }`}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-transparent to-amber-100/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 p-4 text-center">
                <div className="flex flex-col items-center gap-3 mb-3">
                  {category.link && (
                    <div className="relative">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-100 to-amber-200 p-2 border border-amber-300/50 shadow-sm group-hover:scale-110 transition-transform duration-300">
                        <img
                          className="w-full h-full object-contain"
                          src={category.link}
                          alt={category.name}
                          loading="lazy"
                        />
                      </div>
                      {selectedCategory === category.id.toString() && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center">
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        </div>
                      )}
                    </div>
                  )}

                  <h3
                    className={`font-bold text-sm leading-tight transition-colors duration-200 ${
                      selectedCategory === category.id.toString()
                        ? "text-amber-800"
                        : "text-gray-700 group-hover:text-amber-700"
                    }`}
                  >
                    {category.name}
                  </h3>
                </div>

                <div
                  className={`text-xs font-medium transition-colors duration-200 ${
                    selectedCategory === category.id.toString()
                      ? "text-amber-600"
                      : "text-gray-500 group-hover:text-amber-600"
                  }`}
                >
                  مشاهده محصولات
                </div>

                <div
                  className={`absolute bottom-0 left-1/2 transform -translate-x-1/2 h-1 bg-gradient-to-r from-amber-400 to-orange-400 rounded-full transition-all duration-300 ${
                    selectedCategory === category.id.toString()
                      ? "w-8 opacity-100"
                      : "w-0 opacity-0"
                  }`}
                ></div>
              </div>
              <div className="absolute inset-0 border-2 border-transparent group-hover:border-amber-200/50 rounded-xl transition-all duration-300"></div>
            </div>
          ))}
        </div>

        {selectedCategorySlug !== "category_type_melted" && (
          <ProductFilter
            onFilter={handleFilter}
            isSubmitting={isSubmit}
            className="mb-4"
          />
        )}

        <div
          ref={containerRef}
          className="overflow-y-auto h-[calc(100vh-200px)] hide-scrollbar"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 xl:grid-cols-3 gap-4 px-2 pb-5">
            {products.length === 0 && !isLoading && (
              <div className="text-center text-gray-500 col-span-full py-10">
                محصولی برای نمایش وجود ندارد.
              </div>
            )}
            {Loading || loadingAboutUsData ? (
              <div className="flex justify-center items-center h-40 col-span-full">
                <Loader caption="درحال دریافت اطلاعات" />
              </div>
            ) : selectedCategorySlug !== "category_type_melted" ? (
              products.map((product, index) => {
                if (products.length === index + 1 && hasMoreProducts) {
                  return (
                    <div
                      ref={lastProductElementRef}
                      key={product?.id || `product-${index}`}
                    >
                      <ProductCard
                        settings={aboutData}
                        product={product}
                        quantity_step={aboutData.data?.quantity_step}
                      />
                    </div>
                  );
                }
                return (
                  <ProductCard
                    settings={aboutData}
                    quantity_step={aboutData.data?.quantity_step}
                    key={product?.id || `product-${index}`}
                    product={product}
                  />
                );
              })
            ) : null}
            {(isLoading || loadingAboutUsData) && products.length > 0 && (
              <div className="col-span-full flex items-center justify-center py-4">
                در حال بارگذاری...
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default ProductsPage;
