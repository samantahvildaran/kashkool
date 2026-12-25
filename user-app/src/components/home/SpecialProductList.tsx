// @ts-nocheck
import { useEffect, useState } from "react";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import type { AboutData, Product } from "../../utils/types/common.types";
import ProductCard from "./ProductCard";
import useApi from "../../hooks/useApi";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import { ArrowRight, Package } from "lucide-react";
import { Link } from "react-router";
import Loader from "../Loader.tsx";

const SpecialProductList = ({ aboutData }: { aboutData?: AboutData }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [hasMoreProducts, setHasMoreProducts] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  const { callApi, isLoading } = useApi<Product>();

  /** 🟢 گرفتن محصولات ویژه از API */
  const fetchProducts = async (append = false, pageNumber = 1) => {
    if (!append && isLoading) return;
    if (append && (isFetchingMore || !hasMoreProducts)) return;

    if (append) setIsFetchingMore(true);

    try {
      const url = `${API_ENDPOINTS.PRODUCTS}?paginate=5&page=${pageNumber}&is_special=true`;
      const response = await callApi("get", url, undefined, true);

      const pagination = response?.data;
      const newProducts = pagination?.data || [];

      if (append) {
        setProducts((prev) => [...prev, ...newProducts]);
      } else {
        setProducts(newProducts);
      }

      const lastPage = pagination?.last_page || 1;
      setHasMoreProducts(pageNumber < lastPage);
    } catch (err) {
      console.error("Error fetching special products:", err);
      setHasMoreProducts(false);
    } finally {
      if (append) setIsFetchingMore(false);
    }
  };

  /** 🟡 وقتی به انتهای Swiper رسید، صفحه بعدی لود می‌شود */
  const handleLoadNextPage = () => {
    if (hasMoreProducts && !isFetchingMore) {
      const nextPage = page + 1;
      setPage(nextPage);
    }
  };

  /** 🟣 بارگذاری اولیه */
  useEffect(() => {
    fetchProducts(false, 1);
  }, []);

  /** 🔵 هر بار که page تغییر کند => فچ جدید */
  useEffect(() => {
    if (page > 1) fetchProducts(true, page);
  }, [page]);

  /** 🟠 فقط محصولات ویژه */
  const displayProducts = products.filter((product) => product.is_special);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-3 border-b border-[#ddd] pb-3">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-[#00B3AC]" />
          <span className="font-semibold">محصولات ویژه</span>
        </div>
        {products.length > 0 && (
          <Link
            className="h-10 max-md:h-8 font-bold text-sm max-md:text-xs rounded-full px-3 gap-x-2 flex items-center bg-[#00B3AC] text-white justify-center"
            to="/products?type=special"
          >
            <span>بیشتر...</span>
            <ArrowRight className="size-4 shrink-0 rotate-180" />
          </Link>
        )}
      </div>

      {/* Loader اولیه */}
      {isLoading && page === 1 && <Loader caption="درحال دریافت اطلاعات..." />}

      {/* بدون محصول */}
      {!displayProducts.length && !isLoading ? (
        <div className="flex flex-col items-center justify-center py-16 px-4">
          <div className="bg-gradient-to-br from-cyan-100 to-teal-100 rounded-full p-8 mb-6 shadow-lg">
            <Package className="w-16 h-16 text-cyan-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            محصول ویژه‌ای یافت نشد
          </h3>
          <p className="text-gray-600 text-center max-w-md">
            در حال حاضر محصول ویژه‌ای موجود نیست. به‌زودی محصولات جدید اضافه
            خواهند شد.
          </p>
        </div>
      ) : (
        <>
          {/* 🟢 Swiper با Infinite Scroll */}
          <Swiper
            modules={[Navigation]}
            spaceBetween={20}
            slidesPerView={1}
            navigation
            watchSlidesProgress={true}
            onReachEnd={handleLoadNextPage} // 🔥 وقتی به آخر رسید، صفحه جدید فچ می‌شود
            breakpoints={{
              350: { slidesPerView: 1 },
              620: { slidesPerView: 2 },
              768: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
            }}
            className="!py-4 !px-2"
          >
            {displayProducts.map((product) => (
              <SwiperSlide
                key={product.id}
                className="!h-auto max-md:!p-6 !p-4"
              >
                <ProductCard
                settings={aboutData}
                  showSellAction={false}
                  product={product}
                  quantity_step={aboutData?.data?.quantity_step}
                />
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Loader هنگام گرفتن صفحه بعدی */}
          {isFetchingMore && (
            <div className="flex justify-center py-6">
              <Loader caption="در حال بارگذاری محصولات بیشتر..." />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SpecialProductList;
