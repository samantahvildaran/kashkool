// @ts-nocheck
import { useState, useEffect } from "react";
import {
  ShoppingCart,
  Plus,
  Minus,
  Package,
  Scale,
  AlertTriangle,
  Sparkles,
  DollarSign,
  Tag,
  TrendingDown,
} from "lucide-react";
import { formatDiscountText } from "../../utils/discountHelper";
import clsx from "clsx";

interface ProductCardProps {
  product: Product;
  quantity_step?: number;
  showSellAction?: boolean;
  showBuyAction?: boolean;
  settings?: Settings;
}

function ProductCard({
  product,
  quantity_step,
  showSellAction = true,
  showBuyAction = true,
  settings,
}: ProductCardProps) {
  const [buyQuantity, setBuyQuantity] = useState(0);
  const [sellQuantity, setSellQuantity] = useState(0);
  const [isInBuyCart, setIsInBuyCart] = useState(false);
  const [isInSellCart, setIsInSellCart] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const categorySlug = product?.category?.type?.slug;

  const isParsianCoin = categorySlug === "category_type_coin";
  const isBar = categorySlug === "category_type_bar";
  const [flyAnimation, setFlyAnimation] = useState<"buy" | "sell" | null>(null);

  const isRepresentative: boolean = JSON.parse(
    localStorage.getItem("is_representative") || "false"
  );

  const triggerFlyAnimation = (type: "buy" | "sell") => {
    setFlyAnimation(type);
    setTimeout(() => setFlyAnimation(null), 900);
  };

  useEffect(() => {
    const cart: CartItem[] = JSON.parse(localStorage.getItem("cart") || "[]");
    const existingBuyItem = cart.find((item) => item.id === String(product.id));
    if (existingBuyItem) {
      setBuyQuantity(existingBuyItem.quantity);
      setIsInBuyCart(true);
    }

    const sellCart: CartItem[] = JSON.parse(
      localStorage.getItem("sellCart") || "[]"
    );
    const existingSellItem = sellCart.find(
      (item) => item.id === String(product.id)
    );
    if (existingSellItem) {
      setSellQuantity(existingSellItem.quantity);
      setIsInSellCart(true);
    }
  }, [product.id]);

  const updateBuyCart = (newQuantity: number) => {
    if (newQuantity < 0) return;
    const cart: CartItem[] = JSON.parse(localStorage.getItem("cart") || "[]");
    const existingItemIndex = cart.findIndex(
      (item) => item.id === String(product.id)
    );

    let wasAdded = false;

    if (existingItemIndex >= 0) {
      if (newQuantity > 0) {
        cart[existingItemIndex].quantity = newQuantity;
      } else {
        cart.splice(existingItemIndex, 1);
        setIsInBuyCart(false);
      }
    } else if (newQuantity > 0) {
      cart.push({
        id: String(product.id),
        name: product.name,
        sell_price: product.sell_price,
        buy_price: product.buy_price,
        can_sell: product.can_sell,
        global_discount: product.global_discount,
        global_discounted_price: product?.global_discounted_price,
        weight: product.weight,
        type: product.type,
        category: product.category,
        picture: product.pictures[0]?.link || "/images/logo2.png",
        quantity: newQuantity,
        stock: product.stock?.current_stock as number,
      });
      setIsInBuyCart(true);
      wasAdded = true;
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    setBuyQuantity(newQuantity);
    updateCartBadge();

    if (wasAdded) {
      triggerFlyAnimation("buy");
    }
  };

  const updateSellCart = (newQuantity: number) => {
    if (newQuantity < 0) return;

    const sellCart: CartItem[] = JSON.parse(
      localStorage.getItem("sellCart") || "[]"
    );
    const existingItemIndex = sellCart.findIndex(
      (item) => item.id === String(product.id)
    );

    let wasAdded = false;

    if (existingItemIndex >= 0) {
      if (newQuantity > 0) {
        sellCart[existingItemIndex].quantity = newQuantity;
      } else {
        sellCart.splice(existingItemIndex, 1);
        setIsInSellCart(false);
      }
    } else if (newQuantity > 0) {
      sellCart.push({
        id: String(product.id),
        name: product.name,
        sell_price: product.sell_price,
        buy_price: product.buy_price,
        global_discount: product.global_discount,
        can_sell: product.can_sell,
        weight: product.weight,
        global_discounted_price: product?.global_discounted_price,
        type: product.type,
        category: product.category,
        picture: product.pictures[0]?.link || "/images/logo2.png",
        quantity: newQuantity,
        stock: product.sell_quantity as number,
        sell_quantity: product.sell_quantity,
      });
      setIsInSellCart(true);
      wasAdded = true;
    }

    localStorage.setItem("sellCart", JSON.stringify(sellCart));
    setSellQuantity(newQuantity);
    updateCartBadge();

    if (wasAdded) {
      triggerFlyAnimation("sell");
    }
  };

  const isProductSellable = !!product.sellable;
  const isProductBuyable = !!product.buyable;

  const getStepValue = () => {
    if (product?.category?.type?.slug === "category_type_silver_bar") {
      return 1;
    } else if (
      isRepresentative &&
      quantity_step &&
      product?.category?.type?.slug === "category_type_coin" &&
      !product.type
    ) {
      if (product.weight >= 1.1 && product.weight <= 30) {
        return 1;
      } else if (product.weight <= 1) {
        return quantity_step || 1;
      } else {
        return 1;
      }
    } else if (product?.category?.type?.slug === "category_type_bar") {
      return 1;
    } else if (isRepresentative && quantity_step && !product.type) {
      return product.weight >= 1 ? 1 : quantity_step;
    }
    return 1;
  };

  const increaseBuyQuantity = () => {
    const step = getStepValue();
    const stock = product.stock?.current_stock || 0;

    if (stock === 0) {
      // پیش سفارش: نامحدود ولی step رعایت شود
      updateBuyCart(buyQuantity + step);
      return;
    }

    // موجودی داریم
    const remaining = stock - buyQuantity;

    if (remaining >= step) {
      // هنوز می‌تونه یک step کامل برداره
      updateBuyCart(buyQuantity + step);
    } else if (remaining > 0) {
      // آخر موجودی: اضافه می‌کنیم بقیه موجودی
      updateBuyCart(buyQuantity + remaining);
    }
    // اگر remaining = 0، کاری نکن
  };
  const handleAddToCart = () => {
    if (isInBuyCart) return;

    const step = getStepValue(); // مقدار داینامیک
    const stock = product.stock?.current_stock || 0;

    if (stock === 0) {
      // پیش سفارش: هرچقدر خواست اضافه می‌کنه با همون step
      updateBuyCart(buyQuantity + step);
    } else {
      const remaining = stock - buyQuantity;

      if (remaining >= step) {
        updateBuyCart(buyQuantity + step);
      } else if (remaining > 0) {
        // آخر موجودی: فقط مقدار باقی‌مانده رو اضافه می‌کنه
        updateBuyCart(buyQuantity + remaining);
      }
      // remaining = 0 → کاری نکن
    }
  };

  const decreaseBuyQuantity = () => {
    const step = getStepValue();
    const newQuantity = buyQuantity - step;
    updateBuyCart(newQuantity > 0 ? newQuantity : 0);
  };

  const increaseSellQuantity = () => {
    if (sellQuantity + 1 <= (product.sell_quantity || 0)) {
      updateSellCart(sellQuantity + 1);
    }
  };

  const decreaseSellQuantity = () => {
    if (sellQuantity > 1) {
      updateSellCart(sellQuantity - 1);
    } else {
      updateSellCart(0);
    }
  };

  const updateCartBadge = () => {
    const badge = document.getElementById("cart-badge");
    if (badge) {
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      const sellCart = JSON.parse(localStorage.getItem("sellCart") || "[]");
      const totalItems = [...cart, ...sellCart].reduce(
        (total: number, item: CartItem) => total + item.quantity,
        0
      );
      badge.textContent = totalItems.toString();
    }
  };

  const handleImageLoad = () => setImageLoading(false);
  const handleImageError = () => {
    setImageLoading(false);
    setImageError(true);
  };

  const hasGlobalDiscount =
    product.global_discount &&
    parseFloat(product?.global_discount?.discount_value || "0") > 0;

  // ────── منطق جدید بسته شدن خرید/فروش ───────
  const isBuyClosedGlobally = settings?.data?.close_all_product_buy === 1;

  const isSilverBar =
    product?.category?.type?.slug === "category_type_silver_bar";

  const isSilverBarBuyClosed = settings?.data?.close_silver_bar_buy === 1;
  const isSilverBarSellClosed = settings?.data?.close_silver_bar_sell === 1;

  const isBuyDisabled =
    product.sellable !== 1 ||
    isBuyClosedGlobally ||
    (product.type && settings?.data?.close_buy_bank_coin === 1) ||
    (isSilverBar && isSilverBarBuyClosed);

  const isSellDisabled =
    product.buyable !== 1 ||
    settings?.data?.close_sell_for_all_products === 1 ||
    (product.type && settings?.data?.close_sell_bank_coin === 1) ||
    (isSilverBar && isSilverBarSellClosed);
  // ─────────────────────────────────────────────
  const getReferencePrice = () => {
    return isParsianCoin || isBar ? product.sell_price : product.buy_price;
  };

  const isAvailable = () => {
    return product.stock?.current_stock > 0 && getReferencePrice() > 0;
  };
  const getBuyButtonText = () => {
    if (!isProductSellable) return "خرید این محصول غیرفعال است";
    if (isBuyClosedGlobally) return "خرید تمام محصولات بسته است";

    if (isParsianCoin && settings?.data?.close_buy_bank_coin === 1)
      return "خرید سکه بانکی بسته است";

    if (isSilverBar && isSilverBarBuyClosed) return "خرید شمش نقره بسته است";

    return isAvailable() ? "افزودن به سبد خرید" : "پیش سفارش";
  };

  const getSellButtonText = () => {
    if (!isProductBuyable) return "فروش این محصول غیرفعال است";
    if (settings?.data?.close_sell_for_all_products === 1)
      return "فروش تمام محصولات بسته است";
    if (product.type && settings?.data?.close_sell_bank_coin === 1)
      return "فروش سکه بانکی بسته است";
    if (isSilverBar && isSilverBarSellClosed) return "فروش شمش نقره بسته است";
    return "افزودن به سبد فروش";
  };

  return (
    <>
      <style jsx>{`
        @keyframes flyUp {
          0% {
            transform: translateY(0);
            opacity: 1;
          }
          70% {
            transform: translateY(-120px);
            opacity: 1;
          }
          100% {
            transform: translateY(-160px);
            opacity: 0;
          }
        }
        .animate-fly {
          animation: flyUp 0.9s ease-out forwards;
        }
      `}</style>

      <div className="group relative bg-card rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden border border-black/5 w-full max-w-xs mx-auto">
        {/* بدج‌های بالا */}
        <div className="absolute flex-wrap top-2 right-2 z-10 flex items-center gap-2">
          {product.is_special && (
            <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-2 py-1 rounded-full text-xs font-bold shadow-md flex items-center gap-1">
              <Sparkles className="h-3 w-3" />
              <span>ویژه</span>
            </div>
          )}
          {product.can_sell && (
            <div className="bg-gradient-to-r from-green-400 to-emerald-500 text-white px-2 py-1 rounded-full text-xs font-bold shadow-md flex items-center gap-1">
              <Sparkles className="h-3 w-3" />
              <span>موجود برای فروش</span>
            </div>
          )}
          {hasGlobalDiscount && !showSellAction && (
            <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-2 py-1 rounded-full text-xs font-bold shadow-md flex items-center gap-1">
              <Tag className="h-3 w-3" />
              <span>{formatDiscountText(product.global_discount)}</span>
            </div>
          )}
        </div>

        {/* تصویر محصول */}
        <div className="relative h-40 overflow-hidden bg-gradient-to-br from-whitemuted/50 to-card">
          {imageLoading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="animate-spin rounded-full h-6 w-6 border-2 border-black/10 border-t-primary"></div>
            </div>
          )}
          {imageError ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 bg-gray-200/30">
              <Package className="h-12 w-12 mb-2" />
              <span className="text-xs">تصویر موجود نیست</span>
            </div>
          ) : (
            <img
              className={`w-full h-full object-contain transition-all duration-500 group-hover:scale-105 p-3 ${
                imageLoading ? "opacity-0" : "opacity-100"
              }`}
              src={product?.pictures[0]?.link || "/images/logo2.png"}
              alt={product.name}
              onLoad={handleImageLoad}
              onError={handleImageError}
              loading="lazy"
            />
          )}
        </div>

        <div className="p-3 space-y-3">
          {/* نام و مشخصات */}
          <div className="space-y-1">
            <h3 className="font-bold text-foreground text-sm line-clamp-1">
              {product?.name}
            </h3>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1 text-muted-foreground">
                <Scale className="h-3 w-3 text-amber-500" />
                <span>{product?.weight} گرم</span>
              </div>
              <div className="flex items-center gap-x-2">
                {product.fineness && (
                  <div className="bg-primary/10 px-2 py-0.5 rounded border border-amber-200 bg-amber-50 text-amber-800">
                    <span className="text-xs text-primary font-medium">
                      عیار {product.fineness}
                    </span>
                  </div>
                )}
                {product.sell_quantity && showSellAction && (
                  <div className="bg-primary/10 px-2 py-0.5 rounded border border-amber-200 bg-amber-50 text-amber-800">
                    <span className="text-xs text-primary font-medium">
                      موجودی شما: {product.sell_quantity}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* اجرت خرید */}
          {showBuyAction && (
            <div
              className={clsx(
                "flex items-center justify-between text-xs font-bold rounded-lg p-2 border",
                hasGlobalDiscount
                  ? "bg-gradient-to-r from-red-50 to-pink-50 border-red-200"
                  : "border border-amber-200 bg-amber-50 text-amber-800",
                isBuyDisabled && "opacity-70" // اختیاری: کمی کم‌رنگ شود وقتی خرید بسته است
              )}
            >
              <div>
                {isRepresentative
                  ? product?.type ||
                    product?.category?.type?.slug === "category_type_silver_bar"
                    ? "قیمت خرید"
                    : "اجرت خرید"
                  : "قیمت خرید"}
              </div>
              <div className="text-sm font-bold text-foreground text-center">
                {hasGlobalDiscount && (
                  <div className="flex items-center gap-1 mb-1">
                    <TrendingDown className="h-3 w-3 text-red-600" />
                    <span className="text-xs line-through text-gray-500 font-light">
                      {isBuyDisabled
                        ? "-"
                        : Number(product?.sell_price)
                            .toLocaleString()
                            .replaceAll(",", "/")}
                      ریال
                    </span>
                  </div>
                )}
                <div className={hasGlobalDiscount ? "text-red-600" : ""}>
                  {hasGlobalDiscount && !isBuyDisabled
                    ? Number(product.global_discounted_price)
                        .toLocaleString()
                        .replaceAll(",", "/")
                    : isBuyDisabled
                    ? " - "
                    : Number(product?.sell_price)
                        .toLocaleString()
                        .replaceAll(",", "/")}
                  <span className="text-xs text-muted-foreground mr-1">
                    ریال
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* قیمت فروش */}
          {product.can_sell && showSellAction && (
            <div className="flex items-center justify-between text-xs font-bold rounded-lg p-2 border border-amber-200 bg-amber-50 text-amber-800">
              {isRepresentative
                ? product?.type ||
                  product?.category?.type?.slug === "category_type_silver_bar"
                  ? "قیمت فروش"
                  : "اجرت فروش"
                : "قیمت فروش"}
              <div className="flex text-sm font-bold text-foreground text-center">
                <div>
                  {Math.floor(Number(product?.buy_price))
                    .toLocaleString()
                    .replaceAll(",", "/")}
                </div>
                <span className="text-xs text-muted-foreground mr-1">ریال</span>
              </div>
            </div>
          )}

          {/* دکمه‌ها و انیمیشن */}
          <div className="space-y-3 relative">
            {/* انیمیشن پرواز خرید */}
            {flyAnimation === "buy" && (
              <div className="absolute inset-x-0 bottom-12 flex justify-center pointer-events-none z-30">
                <div className="animate-fly bg-green-500 text-white rounded-full p-4 shadow-xl">
                  <ShoppingCart className="w-8 h-8" />
                </div>
              </div>
            )}

            {/* انیمیشن پرواز فروش */}
            {flyAnimation === "sell" && (
              <div className="absolute inset-x-0 bottom-12 flex justify-center pointer-events-none z-30">
                <div className="animate-fly bg-red-500 text-white rounded-full p-4 shadow-xl">
                  <DollarSign className="w-8 h-8" />
                </div>
              </div>
            )}

            {/* بخش خرید */}
            {showBuyAction && (
              <div className="flex flex-col gap-y-2 items-center justify-center">
                {isInBuyCart && (
                  <div className="w-full flex items-center bg-muted/50 rounded-xl border border-black/10 overflow-hidden">
                    <button
                      onClick={increaseBuyQuantity}
                      className="w-8 h-8 flex items-center justify-center text-green-500 hover:bg-green-50  transition-all duration-200 hover:text-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <div className="flex-1 h-8 flex items-center justify-center flex-col bg-card border border-black/5 font-bold text-foreground text-sm">
                      <span>{buyQuantity}</span>
                    </div>
                    <button
                      onClick={decreaseBuyQuantity}
                      className="w-8 h-8 flex items-center justify-center text-red-500 hover:bg-red-50 transition-all duration-200 hover:text-red-600"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                  </div>
                )}

                <button
                  disabled={isBuyDisabled}
                  onClick={handleAddToCart}
                  className={clsx(
                    "w-full bg-gradient-to-r text-white py-2 rounded-lg font-bold transition-all duration-300 flex items-center justify-center gap-2 text-sm shadow-md hover:shadow-lg disabled:!opacity-50 disabled:!cursor-not-allowed disabled:!from-gray-400 disabled:!to-gray-500",
                    !product.stock?.current_stock || getReferencePrice() <= 0
                      ? "from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700"
                      : "from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
                  )}
                >
                  <ShoppingCart className="size-3" />
                  <span>{getBuyButtonText()}</span>
                </button>
              </div>
            )}

            {/* بخش فروش */}
            {product.can_sell && showSellAction && (
              <div className="flex items-center justify-center flex-col gap-y-2">
                {product.sell_quantity ? (
                  <>
                    {isInSellCart && (
                      <div className="w-full flex items-center rounded-xl border border-black/10 overflow-hidden">
                        <button
                          onClick={increaseSellQuantity}
                          className="w-8 h-8 flex items-center justify-center text-green-500 hover:bg-green-50  transition-all duration-200 hover:text-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <div className="flex-1 h-8 flex items-center justify-center flex-col bg-card border border-black/5 font-bold text-foreground text-sm">
                          {sellQuantity}
                        </div>
                        <button
                          onClick={decreaseSellQuantity}
                          className="w-8 h-8 flex items-center justify-center text-red-500 hover:bg-red-50 transition-all duration-200 hover:text-red-600"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    <button
                      disabled={isSellDisabled}
                      onClick={() => {
                        if (isInSellCart) return;
                        updateSellCart(1);
                      }}
                      className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-2 rounded-lg font-bold transition-all duration-300 flex items-center justify-center gap-2 text-sm shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:from-gray-400 disabled:to-gray-500"
                    >
                      <DollarSign className="size-3" />
                      <span>{getSellButtonText()}</span>
                    </button>
                  </>
                ) : (
                  <button
                    disabled
                    className="w-full bg-muted text-muted-foreground py-2 rounded-lg font-medium cursor-not-allowed flex items-center justify-center gap-2 border border-border text-sm"
                  >
                    <AlertTriangle className="size-3" />
                    <span>ناموجود</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default ProductCard;
