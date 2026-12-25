import { Product } from "../../utils/types/common.types";

interface ProductCardProps {
  product: Product;
  onAddToCart: () => void;
  mode: string;
}

const ProductCard = ({ product, onAddToCart, mode }: ProductCardProps) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow max-h-48 flex gap-5 items-center p-4">
      <img
        className={`${
          product?.pictures[0]?.link
        } shrink-0 size-28 max-md:size-20 object-cover rounded-lg`}
        src={product?.pictures[0]?.link || "test.png"}
        onError={(e) => e.currentTarget.src = "/images/default-image.png"}
        alt=""
      />
      <div className="w-full">
        <div className="flex justify-between items-start">
          <h3 className=" font-semibold text-gray-800">
            {product.name}
          </h3>
          {product.is_special && (
            <span className="bg-[#b01818] text-white text-xs px-2 py-1 rounded">
              ویژه
            </span>
          )}
        </div>
        <div className="my-1 text-sm text-gray-600">
          <p className="line-clamp-1"> وزن: {product.weight} گرم</p>{" "}
        </div>
        {mode == "sell" ? (
          <div className="my-1 text-sm text-gray-600">
            <p className="line-clamp-1">
              تعداد :{" "}
              {product?.stock?.current_stock
                ? product?.stock?.current_stock
                : "-"}
            </p>
          </div>
        ) : (
          ""
        )}
        <div className="my-1 text-sm text-gray-600">
          <p className="line-clamp-1">
            {product?.descriptions ? product?.descriptions : "-"}
          </p>
        </div>
        <div className="flex justify-between items-center mt-2">
          <span className=" font-bold text-gray-600">
            {Math.trunc(Number(product?.calculated_price || 0)).toLocaleString().replaceAll(",", "/")} ریال
          </span>
          {mode == "sell" && product?.stock?.current_stock == 0 ? (
            <button
              type="button"
              className="!bg-[#e3e3e3] px-3 py-1.5 !rounded-none transition-colors gold-btn !min-w-20 !text-[13px] !text-black !font-normal"
              disabled
            >
              موجود نیست
            </button>
          ) : (
            <button
              onClick={onAddToCart}
              className="bg-[#a27a25] text-white px-3 py-1.5 rounded-lg transition-colors  gold-btn !min-w-20"
              disabled={mode == "sell" && product?.stock?.current_stock == 0}
              title={product?.stock?.current_stock == 0 ? "عدم موجودی" : ""}
            >
              {mode == "buy" ? "خرید" : "فروش"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
