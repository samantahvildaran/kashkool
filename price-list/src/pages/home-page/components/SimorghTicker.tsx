import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";

import { useProductQuery } from "@/services/query/useProductQuery";
import { useCategoriesQuery } from "@/services/query/useCategoriesQuery";

const SimorghTicker = () => {
  const { data: categoriesData, isLoading: isLoadingCategories } =
    useCategoriesQuery();

  const categoryId = categoriesData?.data?.find(
    (item) => item.name === "شمش" || item.type.slug === "category_type_bar",
  )?.id;

  const { data: ProductsData, isLoading: isLoadingProducts } =
    useProductQuery(categoryId);

  const products =
    Array.isArray(ProductsData?.data) && ProductsData?.data.length > 0
      ? ProductsData.data
      : [];

  if (isLoadingCategories || isLoadingProducts) {
    return (
      <div className="w-full max-w-7xl mx-auto h-16 max-md:h-14 bg-white/95 backdrop-blur-md border border-gray-200 rounded-2xl flex items-center justify-center text-black font-titr text-xl max-md:text-lg shadow-[0_10px_30px_rgba(0,0,0,0.08)]">
        در حال دریافت قیمت...
      </div>
    );
  }

  if (products.length === 0) return null;

  return (
    <div className="w-full max-w-7xl mx-auto h-16 max-md:h-14 bg-white/95 backdrop-blur-md border border-gray-200 rounded-2xl flex items-center overflow-hidden font-titr shadow-[0_10px_30px_rgba(0,0,0,0.08)]">
      <Swiper
        direction="horizontal"
        slidesPerView="auto"
        spaceBetween={60}
        loop={true}
        modules={[Autoplay]}
        speed={8000}
        autoplay={{
          delay: 0,
          disableOnInteraction: false,
        }}
        className="w-full h-full continuous-ticker"
      >
        {products.map((product) => {
          let displayName = product.name || "";
          if (!displayName.includes("سیمرغ")) {
            displayName = displayName.includes("شمش")
              ? displayName.replace("شمش", "شمش سیمرغ")
              : `شمش سیمرغ ${displayName}`;
          }

          return (
            <SwiperSlide key={product.id} className="!w-auto">
              <div className="flex items-center h-full gap-x-4 max-md:gap-x-3 text-xl max-md:text-base leading-none">
                <span className="text-black font-bold whitespace-nowrap">
                  <span className="text-yellow-600 ml-1.5">◈</span>
                  {displayName}
                </span>
                <span className="text-red-600 font-bold whitespace-nowrap">
                  خرید: {product.buy_price.toLocaleString()}
                </span>
                <span className="text-gray-300">|</span>
                <span className="text-green-700 font-bold whitespace-nowrap">
                  فروش: {product.sell_price.toLocaleString()}
                </span>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>

    </div>
  );
};

export default SimorghTicker;
