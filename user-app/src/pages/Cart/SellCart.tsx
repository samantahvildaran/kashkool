/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import { useState, useEffect } from "react";
import MainLayout from "../../components/MainLayout";
import { CartHeadIcon } from "../../components/icons";
import type {
  AboutData,
  CartItem,
  DeliveryMethod,
} from "../../utils/types/common.types";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import useDebounce from "../../hooks/useDebounce";
import SellCartStep from "../../components/cart/SellCartStep";
import DeliveryStep from "../../components/cart/DeliveryStep";
import { useNavigate } from "react-router";
import axiosInstance from "../../services/api/axiosConfig";

function SellCartPage() {
  const navigate = useNavigate();
  // @ts-ignore
  const [aboutData, setAboutData] = useState<AboutData>();
  const isRepresentative: boolean = JSON.parse(
    localStorage.getItem("is_representative") || "false"
  );
  const [step, setStep] = useState<"cart" | "delivery">("cart");
  const [sellCartItems, setSellCartItems] = useState<CartItem[]>([]);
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
  const debouncedCartItems = useDebounce(sellCartItems, 500);

  const fetchAboutData = async () => {
    try {
      const response = await axiosInstance.get<{
        data: AboutData;
      }>(`${API_ENDPOINTS.ABOUT}`);
      setAboutData(response.data.data);
    } catch (err) {
      console.error("Error fetching profile data:", err);
    }
  };

  useEffect(() => {
    fetchAboutData();
  }, []);

  useEffect(() => {
    const savedSellCart = localStorage.getItem("sellCart");
    if (savedSellCart) {
      setSellCartItems(JSON.parse(savedSellCart));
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

  const updateSellCart = (newCart: CartItem[]) => {
    setSellCartItems(newCart);
    localStorage.setItem("sellCart", JSON.stringify(newCart));

    const badge = document.getElementById("cart-badge");
    if (badge) {
      const buyCart = JSON.parse(localStorage.getItem("cart") || "[]");
      const totalItems = [...buyCart, ...newCart].reduce(
        (total, item) => total + item.quantity,
        0
      );
      badge.textContent = totalItems.toString();
    }
  };

  const increaseQuantity = (id: string) => {
    const newCart = sellCartItems.map((item) => {
      if (item.id === id) {
        return {
          ...item,
          quantity:
            item.quantity + 1 <= item.sell_quantity
              ? item.quantity + 1
              : item.quantity,
        };
      }
      return item;
    });
    updateSellCart(newCart);
  };

  const decreaseQuantity = (id: string) => {
    const newCart = sellCartItems.map((item) =>
      item.id === id
        ? {
            ...item,
            quantity: Math.max(1, item.quantity - 1),
          }
        : item
    );
    updateSellCart(newCart);
  };

  const removeItem = (id: string) => {
    const newCart = sellCartItems.filter((item) => item.id !== id);
    updateSellCart(newCart);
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
        type_slug: "sell",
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
    if (!calculatedCartData || sellCartItems.length === 0) {
      toast.error("سبد فروش شما خالی است یا قیمت‌ها محاسبه نشده‌اند.");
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
          descriptions: "سفارش فروش از فروشگاه آنلاین",
          discount_code: discountCode || null,
          order_items: sellCartItems.map((item) => ({
            product_id: Number(item.id),
            quantity: item.quantity,
          })),
          delivery_id: deliveryId?.toString(),
          address: address,
          province_city_id: cityId,
          type_slug: "sell",
        };
      } else {
        payload = {
          descriptions: "سفارش فروش از فروشگاه آنلاین",
          discount_code: discountCode || null,
          order_items: sellCartItems.map((item) => ({
            product_id: Number(item.id),
            quantity: item.quantity,
          })),
          delivery_id: deliveryId?.toString(),
          type_slug: "sell",
        };
      }

      const response = await callApi("post", API_ENDPOINTS.STORE, payload);

      if (response.success) {
        toast.success("سفارش فروش با موفقیت ثبت شد.");
        updateSellCart([]);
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

  const totalItems = sellCartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );
  const totalWeight = Number(
    sellCartItems
      .reduce((total, item) => total + Number(item.weight) * item.quantity, 0)
      .toFixed(2)
  );

  const submitDiscount = () => {
    if (discountCode && discountCode.length !== 0) {
      calculateHandler(sellCartItems);
      setDiscountLoading(true);
    } else {
      toast.error("لطفا کد تخفیف را وارد کنید.");
    }
  };

  return (
    <MainLayout icon={<CartHeadIcon />} title="سبد فروش">
      <div className="p-4 space-y-2 container mx-auto">
        {step === "cart" ? (
          <SellCartStep
            cartItems={sellCartItems}
            discountCode={discountCode}
            totalItems={totalItems}
            totalWeight={totalWeight}
            calculatedCartData={calculatedCartData}
            isCalculating={isCalculating}
            discountLoading={discountLoading}
            onIncreaseQuantity={increaseQuantity}
            onDecreaseQuantity={decreaseQuantity}
            onRemoveItem={removeItem}
            onDiscountCodeChange={setDiscountCode}
            onSubmitDiscount={submitDiscount}
            is_rep={isRepresentative}
            onProceedToDelivery={() => setStep("delivery")}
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
    </MainLayout>
  );
}

export default SellCartPage;
