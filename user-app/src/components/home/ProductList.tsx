// @ts-nocheck
import { useEffect, useState } from "react";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import axiosInstance from "../../services/api/axiosConfig";
import type {
  AboutData,
  Category,
  Product,
} from "../../utils/types/common.types";
import ProductCard from "./ProductCard";
import useApi from "../../hooks/useApi";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import ProductFilter from "../../components/home/ProductFilter";
import "swiper/css";
import "swiper/css/navigation";
import Loader from "../../components/Loader";
import { ArrowRight, Package } from "lucide-react";
import { Link } from "react-router";

const ProductList = ({ aboutData }: { aboutData?: AboutData }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isSubmit, setIsSubmit] = useState(false);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [filterParams, setFilterParams] = useState({
    name: "",
    weight: "",
    minimum_price: "",
    maximum_price: "",
  });
  const [page, setPage] = useState(1);
  const [hasMoreProducts, setHasMoreProducts] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 10_000_000_000 });

  const { callApi } = useApi<Product>();

  /** گرفتن دسته‌ها */
  const fetchCategories = async () => {
    try {
      const res = await axiosInstance.get<{ data: Category[] }>(
        `${API_ENDPOINTS.CATEGORIES}?is_activated=true`
      );
      setCategories(res?.data?.data || []);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  /** گرفتن محصولات */
  const fetchProducts = async (pageNumber = 1, append: boolean = false) => {
    if (!append) setIsLoading(true);
    else setIsFetchingMore(true);

    try {
      let url = `${API_ENDPOINTS.PRODUCTS}?paginate=5&page=${pageNumber}`;
      if (selectedCategory) url += `&category_id=${selectedCategory}`;
      if (filterParams.name) url += `&name=${filterParams.name}`;
      if (filterParams.weight) url += `&weight=${filterParams.weight}`;
      if (filterParams.minimum_price)
        url += `&minimum_price=${filterParams.minimum_price}`;
      if (filterParams.maximum_price)
        url += `&maximum_price=${filterParams.maximum_price}`;

      const response = await callApi("get", url, undefined, true);
      const pagination = response?.data;
      const newProducts = pagination?.data || [];

      if (append) setProducts((prev) => [...prev, ...newProducts]);
      else setProducts(newProducts);

      const lastPage = pagination?.last_page || 1;
      setHasMoreProducts(pageNumber < lastPage);
    } catch (err) {
      console.error("Error fetching products:", err);
    } finally {
      setIsLoading(false);
      setIsFetchingMore(false);
    }
  };

  /** تغییر دسته */
  const handleCategorySelect = (categoryId: string) => {
    const newCategory = categoryId === selectedCategory ? "" : categoryId;
    setSelectedCategory(newCategory);
    setProducts([]);
    setPage(1);
    setHasMoreProducts(true);
  };

  /** فیلتر */
  const handleFilter = async (name, weight, minPrice, maxPrice) => {
    setIsSubmit(true);
    setFilterParams({
      name,
      weight,
      minimum_price: minPrice,
      maximum_price: maxPrice,
    });
    setProducts([]);
    setPage(1);
    setHasMoreProducts(true);
    setIsSubmit(false);
  };

  /** فچ اولیه */
  useEffect(() => {
    fetchCategories();
  }, []);

  /** هر بار page، category یا filter عوض شد */
  useEffect(() => {
    fetchProducts(page, page > 1);
  }, [page, selectedCategory, filterParams]);

  /** وقتی swiper به آخر رسید */
  const handleReachEnd = () => {
    if (hasMoreProducts && !isFetchingMore) {
      setPage((prev) => prev + 1);
    }
  };

  return (
    <div className="mb-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 border-b border-[#ddd] pb-3">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-[#FFD700]"></div>
          <span className="font-semibold">محصولات</span>
        </div>
      </div>

      {/* دسته‌بندی‌ها */}
      <div className="flex items-center gap-4 whitespace-nowrap overflow-x-auto custom-scrollbar pb-4 mb-6">
        {categories.map((category) =>
          category.type.slug !== "category_type_melted" ? (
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
                    </div>
                  )}
                  <h3
                    className={`font-bold text-sm ${
                      selectedCategory === category.id.toString()
                        ? "text-amber-800"
                        : "text-gray-700 group-hover:text-amber-700"
                    }`}
                  >
                    {category.name}
                  </h3>
                </div>
              </div>
            </div>
          ) : null
        )}
      </div>

      {/* فیلتر */}
      {selectedCategorySlug !== "category_type_melted" && (
        <>
          <div className="!mb-4 flex items-center justify-between border-b border-[#ddd] pb-3">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-[#B400AE]"></div>
              <span className="font-semibold">خرید</span>
            </div>
            {products.length > 0 && (
              <Link
                className="h-10 font-bold text-sm rounded-full px-3 flex items-center bg-[#B400AE] text-white"
                to="/products?type=all"
              >
                <span>بیشتر...</span>
                <ArrowRight className="size-4 rotate-180 ml-2" />
              </Link>
            )}
          </div>
          <ProductFilter
            onFilter={handleFilter}
            isSubmitting={isSubmit}
            className="mb-6 container mx-auto px-2"
            minPriceLimit={priceRange.min}
            maxPriceLimit={priceRange.max}
          />
        </>
      )}

      {/* محصولات */}
      {selectedCategorySlug !== "category_type_melted" ? (
        <div className="relative">
          {isLoading && page === 1 ? (
            <div className="flex justify-center items-center h-40">
              <Loader caption="در حال دریافت اطلاعات" />
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4">
              <div className="bg-gradient-to-br from-amber-100 to-orange-100 rounded-full p-8 mb-6 shadow-lg">
                <Package className="w-16 h-16 text-amber-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                محصولی یافت نشد
              </h3>
              <p className="text-gray-600 text-center max-w-md">
                متاسفانه محصولی با فیلترهای انتخابی شما یافت نشد.
              </p>
            </div>
          ) : (
            <>
              <Swiper
                modules={[Navigation]}
                spaceBetween={20}
                slidesPerView={1}
                navigation
                onReachEnd={handleReachEnd} // ✨ اینجا جادوی کاره!
                breakpoints={{
                  350: { slidesPerView: 1 },
                  620: { slidesPerView: 2 },
                  1024: { slidesPerView: 3 },
                }}
                className="!py-4 !px-2"
              >
                {products.map((product) => (
                  <SwiperSlide key={product.id} className="!h-auto !p-3">
                    <ProductCard
                      settings={aboutData}
                      showSellAction={false}
                      product={product}
                      quantity_step={aboutData?.data?.quantity_step}
                    />
                  </SwiperSlide>
                ))}
              </Swiper>

              {isFetchingMore && (
                <div className="flex justify-center py-6">
                  <Loader caption="در حال بارگذاری محصولات بیشتر..." />
                </div>
              )}
            </>
          )}
        </div>
      ) : null}
    </div>
  );
};

export default ProductList;
