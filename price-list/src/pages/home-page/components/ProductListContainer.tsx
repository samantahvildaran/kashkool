import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";

import type { ProductListContainerProp } from "@/types/component-props.types";
import ProductLoader from "./ProductLoader";
import Product from "./Product";
import DataLoadingError from "@/components/shared/DataLoadingError";
import { useProductQuery } from "@/services/query/useProductQuery";
import { useCategoriesQuery } from "@/services/query/useCategoriesQuery";

const ProductListContainer = ({ productName }: ProductListContainerProp) => {
  const {
    isLoading: isLoadingCategories,
    data: categoriesData,
    isError: isErrorCategories,
    refetch: refetchCategories,
  } = useCategoriesQuery();

  const exactBackendName =
    productName === "سکه پارسیان شاپرک" ? "پارسیان شاپرک" : productName;

  const categoryId = categoriesData?.data?.find(
    (item) => item.name === exactBackendName,
  )?.id;

  const {
    isLoading: isLoadingProducts,
    data: ProductsData,
    isError: isErrorProducts,
    refetch: refetchProducts,
  } = useProductQuery(categoryId);

  const products =
    Array.isArray(ProductsData?.data) && ProductsData?.data.length > 0
      ? ProductsData.data
      : [];

  // Renderer variables
  const productsLoader = Array.from({ length: 10 }).map((_, i: number) => (
    <SwiperSlide key={i}>
      <ProductLoader />
    </SwiperSlide>
  ));

  const productsItem = products.map((product) => (
    <SwiperSlide key={product.id}>
      <Product productData={product} />
    </SwiperSlide>
  ));

  const renderSlides =
    isLoadingCategories || isLoadingProducts ? productsLoader : productsItem;
  const renderError = (isErrorCategories || isErrorProducts) && (
    <SwiperSlide>
      <DataLoadingError
        refetchFunc={isErrorCategories ? refetchCategories : refetchProducts}
        errorMessage={"مشکلی به وجود آمده لطفا دوباره تلاش کنید"}
      />
    </SwiperSlide>
  );

  return (
    <Swiper
      direction="vertical"
      spaceBetween={8}
      breakpoints={{
        0: { spaceBetween: 4 },
        768: { spaceBetween: 8 },
      }}
      slidesPerView={isErrorCategories || isErrorProducts ? 1 : 8}
      modules={[Autoplay]}
      autoplay={{
        delay: 3000,
        disableOnInteraction: false,
      }}
      loop={!(isErrorCategories || isErrorProducts)}
      className="!h-125 max-md:!h-88 !mx-0"
    >
      {renderSlides}
      {renderError}
    </Swiper>
  );
};

export default ProductListContainer;
