/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import { useState, useEffect } from "react";
import MainLayout from "../../components/MainLayout";
import { CartHeadIcon } from "../../components/icons";
import type { CartItem, DeliveryMethod } from "../../utils/types/common.types";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import useDebounce from "../../hooks/useDebounce";
import CartStep from "../../components/cart/CartStep";
import DeliveryStep from "../../components/cart/DeliveryStep";
import { useNavigate } from "react-router";
import { useAboutUsQuery } from "../../services/query/authQuery";
import LoadingSpinner from "../../components/LoadingSpinner";

function CartPage() {
  const isRepresentative: boolean = JSON.parse(
    localStorage.getItem("is_representative") || "false"
  );
  const navigate = useNavigate();

  const [step, setStep] = useState<"cart" | "delivery">("cart");
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [discountCode, setDiscountCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculatedCartData, setCalculatedCartData] = useState<any | null>(
    null
  );
  const [discountLoading, setDiscountLoading] = useState(false);

  const [deliveryMethods, setDeliveryMethods] = useState<DeliveryMethod[]>([]);
  const [deliveryId, setDeliveryId] = useState<number | null>(null);
  const [address, setAddress] = useState("");
  const [provinceId, setProvinceId] = useState<number | null>(null);
  const [cityId, setCityId] = useState<number | null>(null);

  const { callApi } = useApi<any>();
  const debouncedCartItems = useDebounce(cartItems, 500);

  const { data: aboutData, isLoading } = useAboutUsQuery();
  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      setCartItems(JSON.parse(savedCart));
    }
  }, []);

  const fetchDeliveryMethods = async () => {
    try {
      const response = await callApi("get", API_ENDPOINTS.DELIVERIES);
      if (response.success) {
        setDeliveryMethods(response.data);
      }
    } catch (error) {
      console.error("Error fetching delivery methods:", error);
    }
  };

  useEffect(() => {
    fetchDeliveryMethods();
  }, []);

  useEffect(() => {
    if (debouncedCartItems.length > 0) {
      calculateHandler(debouncedCartItems);
    } else {
      setCalculatedCartData(null);
    }
  }, [debouncedCartItems]);

  const updateCart = (newCart: CartItem[]) => {
    setCartItems(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));

    const badge = document.getElementById("cart-badge");
    if (badge) {
      const sellCart = JSON.parse(localStorage.getItem("sellCart") || "[]");
      const totalItems = [...newCart, ...sellCart].reduce(
        (total, item) => total + item.quantity,
        0
      );
      badge.textContent = totalItems.toString();
    }
  };

  const increaseQuantity = (id: string) => {
    const newCart = cartItems.map((item) => {
      if (item.id !== id) return item;

      let step = 1;
      // تعیین step بر اساس نوع محصول و نماینده بودن
      if (item.category?.type?.slug === "category_type_silver_bar") step = 1;
      else if (
        isRepresentative &&
        aboutData.data?.quantity_step &&
        item.category?.type?.slug === "category_type_coin" &&
        !item.type
      ) {
        if (item.weight >= 1.1 && item.weight <= 30) step = 1;
        else if (item.weight <= 1) step = aboutData.data.quantity_step || 1;
        else step = 1;
      } else if (item.category?.type?.slug === "category_type_bar") step = 1;
      else if (
        isRepresentative &&
        aboutData.data?.quantity_step &&
        !item.type
      ) {
        step = item.weight >= 1 ? 1 : aboutData.data.quantity_step;
      }

      // منطق افزایش با در نظر گرفتن موجودی و پیش‌سفارش
      const newQuantity =
        item.stock === 0
          ? item.quantity + step // پیش‌سفارش: نامحدود
          : (() => {
              const remaining = item.stock - item.quantity;
              if (remaining >= step) return item.quantity + step;
              if (remaining > 0) return item.quantity + remaining;
              return item.quantity; // موجودی صفر یا کمتر از step: کاری نکن
            })();

      return { ...item, quantity: newQuantity };
    });

    updateCart(newCart);
  };

  const decreaseQuantity = (id: string) => {
    const newCart = cartItems.map((item) => {
      if (item.id !== id) return item;

      let step = 1;
      if (item.category?.type?.slug === "category_type_silver_bar") step = 1;
      else if (
        isRepresentative &&
        aboutData.data?.quantity_step &&
        item.category?.type?.slug === "category_type_coin" &&
        !item.type
      ) {
        if (item.weight >= 1.1 && item.weight <= 30) step = 1;
        else if (item.weight <= 1) step = aboutData.data.quantity_step || 1;
        else step = 1;
      } else if (item.category?.type?.slug === "category_type_bar") step = 1;
      else if (
        isRepresentative &&
        aboutData.data?.quantity_step &&
        !item.type
      ) {
        step = item.weight >= 1 ? 1 : aboutData.data.quantity_step;
      }

      const newQuantity = item.quantity - step;
      return {
        ...item,
        quantity:
          item.quantity < 1 ? item.quantity : newQuantity > 0 ? newQuantity : 1,
      };
    });

    updateCart(newCart);
  };

  const removeItem = (id: string) => {
    const newCart = cartItems.filter((item) => item.id !== id);
    updateCart(newCart);
  };

  const calculateHandler = async (cartItemsToCalculate: CartItem[]) => {
    if (cartItemsToCalculate.length === 0) {
      setCalculatedCartData(null);
      return;
    }

    setIsCalculating(true);

    try {
      const payload = {
        order_items: cartItemsToCalculate.map((item) => ({
          product_id: Number(item.id),
          quantity: item.quantity,
        })),
        discount_code: discountCode,
        type_slug: "buy",
      };

      const response = await callApi("post", API_ENDPOINTS.CALCULATE, payload);
      setDiscountLoading(false);

      if (response.success) {
        setCalculatedCartData(response.data);
      } else {
        setDiscountCode("");
        setCalculatedCartData(null);
      }
    } catch (error) {
      console.error("Calculate error:", error);
      setDiscountLoading(false);
      setDiscountCode("");
    } finally {
      setIsCalculating(false);
      setDiscountLoading(false);
    }
  };

  const submitOrderHandler = async () => {
    if (!calculatedCartData || cartItems.length === 0) {
      toast.error("سبد خرید شما خالی است یا قیمت‌ها محاسبه نشده‌اند.");
      return;
    }

    const selectedMethod = deliveryMethods.find(
      (method) => method.id === deliveryId
    );
    if (!selectedMethod) {
      toast.error("لطفا روش حمل و نقل را انتخاب کنید.");
      return;
    }
    if (selectedMethod?.type?.slug === "delivery_type_post") {
      if (!provinceId || !cityId || !address) {
        toast.error("لطفا اطلاعات حمل و نقل را کامل کنید.");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      let payload;
      if (selectedMethod?.type?.slug === "delivery_type_post") {
        payload = {
          descriptions: "سفارش از فروشگاه آنلاین",
          discount_code: discountCode || null,
          order_items: cartItems.map((item) => ({
            product_id: Number(item.id),
            quantity: item.quantity,
          })),
          delivery_id: deliveryId?.toString(),
          address: address,
          province_city_id: cityId,
          type_slug: "buy",
        };
      } else {
        payload = {
          descriptions: "سفارش از فروشگاه آنلاین",
          discount_code: discountCode || null,
          order_items: cartItems.map((item) => ({
            product_id: Number(item.id),
            quantity: item.quantity,
          })),
          delivery_id: deliveryId?.toString(),
          type_slug: "buy",
        };
      }

      const response = await callApi("post", API_ENDPOINTS.STORE, payload);

      if (response.success) {
        toast.success("سفارش با موفقیت ثبت شد.");

        updateCart([]);
        setDiscountCode("");
        setCalculatedCartData(null);
        setDeliveryId(null);
        setAddress("");
        setProvinceId(null);
        setCityId(null);

        if (selectedMethod?.type?.slug === "delivery_type_post") {
          navigate("/payment/success", {
            state: { response: response },
            replace: true,
          });
        } else {
          navigate("/payment/success?type=physical", {
            state: { response: response },
            replace: true,
          });
        }
      }
    } catch (error) {
      console.error("Submit error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );
  const totalWeight = Number(
    cartItems
      .reduce((total, item) => total + Number(item.weight) * item.quantity, 0)
      .toFixed(2)
  );

  const submitDiscount = () => {
    if (discountCode && discountCode.length !== 0) {
      calculateHandler(cartItems);
      setDiscountLoading(true);
    } else {
      toast.error("لطفا کد تخفیف را وارد کنید.");
    }
  };

  return (
    <MainLayout icon={<CartHeadIcon />} title="سبد خرید">
      {isLoading ? (
        <div className="h-screen flex items-center justify-center">
          <LoadingSpinner />
        </div>
      ) : (
        <div className="p-4 space-y-2 container mx-auto">
          {step === "cart" ? (
            <CartStep
              cartItems={cartItems}
              discountCode={discountCode}
              totalItems={totalItems}
              totalWeight={totalWeight}
              calculatedCartData={calculatedCartData}
              isCalculating={isCalculating}
              discountLoading={discountLoading}
              onIncreaseQuantity={increaseQuantity}
              onDecreaseQuantity={decreaseQuantity}
              setTypeSlug={() => {}}
              onRemoveItem={removeItem}
              onDiscountCodeChange={setDiscountCode}
              onSubmitDiscount={submitDiscount}
              onProceedToDelivery={() => setStep("delivery")}
              typeSlug="buy"
              is_rep={isRepresentative}
            />
          ) : (
            <DeliveryStep
              onBackToCart={() => setStep("cart")}
              onSubmitOrder={submitOrderHandler}
              deliveryId={deliveryId}
              address={address}
              provinceId={provinceId}
              cityId={cityId}
              onDeliveryIdChange={setDeliveryId}
              onAddressChange={setAddress}
              onProvinceIdChange={(id) => {
                setProvinceId(id);
                setCityId(null);
              }}
              onCityIdChange={setCityId}
              isSubmitting={isSubmitting}
              deliveryMethods={deliveryMethods}
            />
          )}
        </div>
      )}
    </MainLayout>
  );
}

export default CartPage;
