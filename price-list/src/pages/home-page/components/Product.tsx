import type { ProductProp } from "@/types/component-props.types";

const Product = ({ productData }: ProductProp) => {
  const displayWeight =
    productData.name?.replace(/(سکه|پارسیان|شاپرک)/g, "").trim() || "";

  return (
    <div className="transition-colors h-14 max-md:h-10 bg-black/90 rounded-xl max-md:rounded-lg flex items-center justify-between gap-x-6 px-4 max-md:px-2 text-white font-titr">
      <div className="flex items-center gap-x-3 max-md:gap-x-1.5 whitespace-nowrap">
        <span className="coint-item__animated-circle"></span>
        <span className="line-clamp-1 text-xl max-md:text-base">
          {displayWeight}
        </span>
      </div>

      <div className="flex items-center gap-x-4 max-md:gap-x-2">
        <div className="flex items-center gap-x-1.5 max-md:gap-x-1">
          <span className="text-red-500 text-xl max-md:text-xs">خرید:</span>
          <span className="line-clamp-1 text-xl max-md:text-base">
            {productData.buy_price.toLocaleString()}
          </span>
        </div>

        <span className="block h-4 w-px bg-gray-600/50"></span>

        <div className="flex items-center gap-x-1.5 max-md:gap-x-1">
          <span className="text-emerald-500 text-xl max-md:text-xs">فروش:</span>
          <span className="line-clamp-1 text-xl max-md:text-base">
            {productData.sell_price.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
};

export default Product;