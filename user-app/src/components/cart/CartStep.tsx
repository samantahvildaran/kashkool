/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import { RemoveIcon } from "../icons";
import { formatPrice } from "../../utils/helpers";
import type { CartItem } from "../../utils/types/common.types";
import { Plus, Minus, Tag, TrendingDown } from "lucide-react";
import { useAboutUsQuery } from "../../services/query/authQuery";
import { useUserMaximumPrice } from "../../hooks/useUserMaximumPrice";
import { formatDiscountText } from "../../utils/discountHelper";

interface CartStepProps {
  cartItems: CartItem[];
  discountCode: string;
  totalItems: number;
  totalWeight: number;
  calculatedCartData: any;
  isCalculating: boolean;
  discountLoading: boolean;
  is_rep: boolean;
  setTypeSlug: any;
  onIncreaseQuantity: (id: string) => void;
  onDecreaseQuantity: (id: string) => void;
  onRemoveItem: (id: string) => void;
  onDiscountCodeChange: (code: string) => void;
  onSubmitDiscount: () => void;
  onProceedToDelivery: () => void;
  typeSlug: string;
  setTypeSlug: (slug: string) => void;
}

function CartStep({
  cartItems,
  discountCode,
  totalItems,
  calculatedCartData,
  isCalculating,
  discountLoading,
  onIncreaseQuantity,
  onDecreaseQuantity,
  onRemoveItem,
  onDiscountCodeChange,
  onSubmitDiscount,
  onProceedToDelivery,
  totalWeight,
  is_rep,
}: CartStepProps) {
  const displayDiscountAmount =
    calculatedCartData?.discount?.discount_amount || 0;
  const displayFinalPrice = calculatedCartData?.total_price || 0;
  const globalDiscountAmount = calculatedCartData?.global_discount_amount || 0;

  const handleImageError = (
    e: React.SyntheticEvent<HTMLImageElement, Event>
  ) => {
    e.currentTarget.src = "/images/default-image.png";
  };

  const { data: settings } = useAboutUsQuery();
  const { data: userMaxPrice } = useUserMaximumPrice();

  const userMaximumPrice = parseFloat(userMaxPrice?.maximum_price || "0");
  const isAboveUserMaximum =
    userMaximumPrice > 0 && Number(displayFinalPrice) > userMaximumPrice;

  const globalMaximumPrice = parseFloat(settings?.data?.maximum_price || "0");
  const isAboveGlobalMaximum =
    globalMaximumPrice > 0 && Number(displayFinalPrice) > globalMaximumPrice;

  const isAboveMaximumPrice = isAboveUserMaximum || isAboveGlobalMaximum;

  const getMaxPriceMessage = () => {
    if (isAboveUserMaximum) {
      return `حداکثر مبلغ خرید شما ${userMaximumPrice
        .toLocaleString()
        .replaceAll(",", "/")} ریال می‌باشد`;
    }
    if (isAboveGlobalMaximum) {
      return `حداکثر مبلغ خرید مجاز ${globalMaximumPrice
        .toLocaleString()
        .replaceAll(",", "/")} ریال می‌باشد`;
    }
    return "انتخاب روش ارسال";
  };
  const getCategorySlug = (item: CartItem) => item?.category?.type?.slug;

  const isParsianCoin = (item: CartItem) =>
    getCategorySlug(item) === "category_type_coin";

  const isBar = (item: CartItem) =>
    getCategorySlug(item) === "category_type_bar";
  const getReferencePrice = (item: CartItem) => {
    return isParsianCoin(item) || isBar(item)
      ? item.sell_price
      : item.buy_price;
  };
const isPreOrder = (item: CartItem) => {
  const stock = item.stock;

  // null یا صفر یعنی موجود نیست
  if (stock === null || stock === 0) return true;

  // قیمت نامعتبر
  if (getReferencePrice(item) <= 0) return true;

  return false;
};


  return (
    <div className="space-y-2">
      <div className="space-y-3">
        {cartItems.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            سبد خرید شما خالی است
          </div>
        ) : (
          <>
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="relative overflow-hidden bg-white rounded-xl border border-gray-300 md:p-4 p-2 flex max-md:items-center justify-between flex-col gap-y-1"
              >
                <div className=" flex items-center justify-between w-full">
                  <img
                    src={item?.picture || "/images/logo2.png"}
                    alt={item?.name}
                    onError={handleImageError}
                    className="w-12 h-12 object-cover rounded-lg ml-4 max-md:size-8"
                  />
                  <div className="flex-1 min-w-[150px]">
                    <h3 className="font-bold text-xs md:text-sm flex items-center">
                      {item?.name}
                    </h3>
                    <div className="max-md:hidden flex gap-2 md:gap-4 flex-wrap">
                      <span className="text-gray-600 text-xs md:text-xs">
                        {item?.weight} گرم
                      </span>
                      {/* اجرت خرید */}
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-gray-500">
                          {is_rep
                            ? item?.type ||
                              item?.category?.type?.slug ===
                                "category_type_silver_bar"
                              ? "قیمت خرید"
                              : "اجرت خرید"
                            : "قیمت خرید"}{" "}
                        </span>
                        {item.global_discount ? (
                          <>
                            <span className="text-xs line-through text-gray-400">
                              {formatPrice(getReferencePrice(item))} ریال
                            </span>
                            <span className="font-bold text-xs md:text-sm text-red-600">
                              {formatPrice(item.global_discounted_price)} ریال
                            </span>
                            <span className="text-amber-500 text-xs font-semibold">
                              ({formatDiscountText(item.global_discount)})
                            </span>
                          </>
                        ) : (
                          <span className="font-bold text-xs md:text-sm">
                            {formatPrice(item?.sell_price || 0)} ریال
                          </span>
                        )}
                      </div>
                      <span>|</span>
                      {/* قیمت فروش */}
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-gray-500">
                          {" "}
                          {is_rep
                            ? item?.type ||
                              item?.category?.type?.slug ===
                                "category_type_silver_bar"
                              ? "قیمت فروش"
                              : "اجرت فروش"
                            : "قیمت فروش"}{" "}
                        </span>
                        <span className="font-bold text-xs md:text-sm">
                          {formatPrice(item?.buy_price || 0)} ریال
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center bg-gray-50 rounded-xl max-md:rounded-md border border-gray-200 overflow-hidden">
                      <button
                        onClick={() => onIncreaseQuantity(item.id)}
                        className="max-md:size-5 w-10 h-10 flex items-center justify-center text-green-500 hover:bg-green-50 transition-all duration-200 hover:text-green-600"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                      <div className="max-md:size-7 max-md:text-xs w-12 h-10 flex items-center justify-center bg-white border-x border-gray-200 font-bold text-gray-800">
                        {item.quantity}
                      </div>
                      <button
                        onClick={() => onDecreaseQuantity(item.id)}
                        className="max-md:size-5 w-10 h-10 flex items-center justify-center text-red-500 hover:bg-red-50 transition-all duration-200 hover:text-red-600"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => onRemoveItem(item.id)}
                    className="text-red-500 p-1 mr-1 hover:bg-red-50 rounded transition-colors duration-200"
                  >
                    <RemoveIcon />
                  </button>
                </div>
                <div className="md:hidden flex items-center flex-col gap-y-2">
                  <span className="text-gray-600 text-xs md:text-xs">
                    {item?.weight} گرم
                  </span>
                  {/* اجرت خرید */}
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-gray-500">
                      {is_rep
                        ? item?.type ||
                          item?.category?.type?.slug ===
                            "category_type_silver_bar"
                          ? "قیمت خرید"
                          : "اجرت خرید"
                        : "قیمت خرید"}{" "}
                    </span>
                    {item.global_discount ? (
                      <>
                        <span className="text-xs line-through text-gray-400">
                          {formatPrice(item?.sell_price || 0)}
                        </span>
                        <span className="font-bold text-xs md:text-sm text-red-600">
                          {formatPrice(item.global_discounted_price)} ریال
                        </span>
                        <span className="text-amber-500 text-xs font-semibold">
                          ({formatDiscountText(item.global_discount)})
                        </span>
                      </>
                    ) : (
                      <span className="font-bold text-xs md:text-sm">
                        {formatPrice(item?.sell_price || 0)} ریال
                      </span>
                    )}
                  </div>

                  {/* قیمت فروش */}
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-gray-500">
                      {is_rep
                        ? item?.type ||
                          item?.category?.type?.slug ===
                            "category_type_silver_bar"
                          ? "قیمت فروش"
                          : "اجرت فروش"
                        : "قیمت فروش"}{" "}
                    </span>
                    <span className="font-bold text-xs md:text-sm">
                      {formatPrice(item?.buy_price || 0)} ریال
                    </span>
                  </div>
                </div>
                {isPreOrder(item) && (
                  <span className="px-8 md:h-4 h-2.5 rotate-45 absolute md:top-4 md:-right-8 top-4 -right-8 bg-yellow-300 text-white md:text-[10px] text-[6px] flex items-center justify-center">
                    پیش سفارش
                  </span>
                )}
              </div>
            ))}
          </>
        )}
      </div>

      {cartItems.length > 0 && (
        <div className="bg-white rounded-lg shadow p-4 mt-6">
          <div className="mb-4">
            <div className="flex items-center mb-2 gap-2">
              <span className="text-sm max-md:hidden">کد تخفیف:</span>
              <input
                type="text"
                value={discountCode}
                onChange={(e) => onDiscountCodeChange(e.target.value)}
                placeholder="کد تخفیف"
                className="border border-gray-300 rounded-lg px-2 py-1.5 w-max focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200"
              />
              <button
                onClick={onSubmitDiscount}
                type="button"
                disabled={discountLoading}
                className={`px-5 max-md:px-2 bg-[#00C569] text-white py-2 text-sm rounded-lg font-bold transition-all duration-200 ${
                  discountLoading
                    ? "opacity-70 cursor-not-allowed"
                    : "hover:bg-[#00A558] hover:shadow-md"
                }`}
              >
                {discountLoading ? "در حال بررسی..." : "تایید"}
              </button>
            </div>
          </div>

          <div className="flex justify-between mb-4">
            <span>تعداد کالاها:</span>
            <span>{totalItems}</span>
          </div>

          <div className="flex justify-between mb-4">
            <span>وزن سفارش:</span>
            <span>{totalWeight}</span>
          </div>

          <>
            {globalDiscountAmount > 0 && (
              <div className="flex justify-between items-center bg-gradient-to-r from-red-50 to-pink-50 p-3 rounded-lg mb-4 border border-red-200">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-red-600" />
                  <span className="text-red-700 font-medium">تخفیف عمومی:</span>
                </div>
                <span className="font-bold text-red-600 flex items-center gap-1">
                  <TrendingDown className="w-4 h-4" />
                  {Number(globalDiscountAmount)
                    .toLocaleString()
                    .replaceAll(",", "/")}{" "}
                  ریال
                </span>
              </div>
            )}

            {displayDiscountAmount > 0 && (
              <div className="flex justify-between text-green-600 mb-4 bg-green-50 p-3 rounded-lg border border-green-200">
                <span className="font-medium">مقدار تخفیف:</span>
                <span className="font-bold">
                  {calculatedCartData?.discount?.final_price !== undefined
                    ? Number(displayDiscountAmount)
                        .toLocaleString()
                        .replaceAll(",", "/") + " ریال"
                    : "-"}
                </span>
              </div>
            )}

            <div className="flex justify-between font-bold text-lg mb-4 bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl border-2 border-green-300">
              <span className="text-green-700">مبلغ قابل پرداخت:</span>
              <span className="text-green-600">
                {Number(displayFinalPrice)
                  .toLocaleString()
                  .replaceAll(",", "/")}{" "}
                ریال
              </span>
            </div>
          </>

          <button
            onClick={onProceedToDelivery}
            disabled={
              isCalculating || !calculatedCartData || isAboveMaximumPrice
            }
            className={`w-full bg-[#00C569] text-white py-3 text-sm rounded-lg mt-2 font-bold transition-all duration-200 ${
              isCalculating || !calculatedCartData || isAboveMaximumPrice
                ? "opacity-70 cursor-not-allowed bg-gray-400"
                : "hover:bg-[#00A558] hover:shadow-md transform hover:scale-[1.02]"
            }`}
          >
            {isCalculating ? "در حال محاسبه..." : getMaxPriceMessage()}
          </button>
        </div>
      )}
    </div>
  );
}

export default CartStep;
