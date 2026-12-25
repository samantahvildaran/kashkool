/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  CalculateResponse,
  CartItem,
  Customer,
  DiscountType,
} from "../../utils/types/common.types";
import { useEffect, useState } from "react";
import useDebounce from "../../hooks/useDebounce";
import axiosInstance from "../../services/api/axiosConfig";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import useApi from "../../hooks/useApi";
import { toast } from "react-toastify";
import CustomerInfo from "./CustomerInfo";
import CartItemList from "./CartItemList";
import PaymentAndDiscount from "./PaymentAndDiscount";
import OrderReturnSection from "./OrderReturnSection";
import OrderCalculations from "./OrderCalculations";

type CustomerSearchMode = "search" | "new";

interface OrderSummaryProps {
  cart: CartItem[];
  onRemove: (productId: number | string) => void;
  resetCart: () => void;
  onUpdateQuantity: (
    productId: number | string,
    quantity: number,
    additionalProps?: Partial<CartItem>
  ) => void;
  mode: string;
  orderTypeId: number | null;
  type: string;
}

const debounce = <F extends (...args: any[]) => any>(
  func: F,
  delay: number
) => {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<F>): void => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      func(...args);
    }, delay);
  };
};

const OrderSummary = ({
  cart,
  onRemove,
  onUpdateQuantity,
  resetCart,
  type,
  orderTypeId,
}: OrderSummaryProps) => {
  const [mobile, setMobile] = useState<string | null>("");
  const [fullName, setFullName] = useState("");
  const [customerSearchResults, setCustomerSearchResults] = useState<
    Customer[]
  >([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null
  );
  const [customerMode, setCustomerMode] =
    useState<CustomerSearchMode>("search");

  const [paymentType, setPaymentType] = useState<number | null>(null);
  const [descriptions, setDescriptions] = useState("");
  const [paymentTypes, setPaymentTypes] = useState<any[]>([]);

  const [discountTypes, setDiscountTypes] = useState<DiscountType[]>([]);
  const [hasDiscount, setHasDiscount] = useState<"0" | "1" | "2">("0");
  const [discountType, setDiscountType] = useState<number>();
  const [discountValue, setDiscountValue] = useState<string>("0");
  const [discountCode, setDiscountCode] = useState<string>("");
  const [discountSearchResults, setDiscountSearchResults] = useState<any[]>([]);
  const [isSearchingDiscounts, setIsSearchingDiscounts] = useState(false);

  const [orderId, setOrderId] = useState("");
  const [orderSearchResults, setOrderSearchResults] = useState<any[]>([]);
  const [selectedReturnOrder, setSelectedReturnOrder] = useState<any>(null);

  const { callApi, isLoading } = useApi<any>();
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculatedData, setCalculatedData] = useState<CalculateResponse>();

  const debouncedInvoiceNumber = useDebounce(orderId, 1000);
  const debouncedMobile = useDebounce(mobile, 1000);
  const debouncedDiscountCode = useDebounce(discountCode, 1000);
  const debouncedDiscountValue = useDebounce(discountValue, 1000);
  const debouncedCart = useDebounce(cart, 1000);

  const searchDiscounts = async (query: string) => {
    if (!query || query.length < 2) {
      setDiscountSearchResults([]);
      return;
    }
    setIsSearchingDiscounts(true);
    try {
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.DISCOUNTS}?paginate=200&page=1&name=${query}`
      );
      setDiscountSearchResults(response.data.data?.data || []);
    } catch (error) {
      setDiscountSearchResults([]);
    } finally {
      setIsSearchingDiscounts(false);
    }
  };

  const searchReturnOrders = async (query: string, page = 1) => {
    try {
      let url = `${API_ENDPOINTS.ORDERS}?paginate=15&page=${page}&order_type= sell `;
      if (query) {
        url += `&invoice_number=${query}`;
      }
      const response = await axiosInstance.get(url);
      setOrderSearchResults(response.data.data?.data);
    } catch (error) {
      setOrderSearchResults([]);
    }
  };

  const searchCustomers = async (mobileQuery: string) => {
    try {
      const response = await axiosInstance.get<{ data: Customer[] }>(
        `${API_ENDPOINTS.ALL_CUSTOMERS}?q=${mobileQuery}`
      );
      setCustomerSearchResults(response.data.data);
    } catch (error) {
      setCustomerSearchResults([]);
    }
  };

  const fetchDiscountTypes = async () => {
    const response = await axiosInstance.get(
      `${API_ENDPOINTS.TYPES}?category=discount_type`
    );
    setDiscountTypes(response.data.data);
    setDiscountType(response?.data?.data[0]?.id);
  };

  const fetchPaymentTypes = async () => {
    const response = await axiosInstance.get(
      `${API_ENDPOINTS.TYPES}?category=payment_type`
    );
    setPaymentTypes(response.data.data);
    if (response.data.data.length > 0) {
      setPaymentType(response.data.data[0].id);
    }
  };

  const calculateOrder = async () => {
    setIsCalculating(true);
    try {
      const payload: any = {
        order_items: cart.map((item) => {
          const itemPayload: any = {
            product_id: item.id,
            quantity: item.quantity,
          };
          if (type === "buy") {
            itemPayload.has_making_charge_range = item.has_making_charge_range;
            if (
              item.has_making_charge_range === "true" &&
              item.making_charge_range !== undefined &&
              item.making_charge_range > 0
            ) {
              itemPayload.making_charge_range = item.making_charge_range;
            }
          }
          return itemPayload;
        }),
        type_id: orderTypeId,
      };

      if (type === "sell") {
        if (hasDiscount === "1" && discountCode) {
          payload.discount_code = discountCode;
          payload.discount_type = null;
          payload.discount_value = 0;
        } else if (hasDiscount === "2") {
          payload.discount_type = discountType;
          payload.discount_value = Number(discountValue.replace(/,/g, ""));
          payload.discount_code = null;
        } else {
          payload.discount_code = null;
          payload.discount_type = null;
          payload.discount_value = 0;
        }
      }

      const response = await axiosInstance.post<{ data: CalculateResponse }>(
        API_ENDPOINTS.CALCULATE_ORDER,
        payload
      );
      setCalculatedData(response.data?.data);
    } finally {
      setIsCalculating(false);
    }
  };

  const handleSubmitOrder = async () => {
    if (cart.length === 0) {
      toast.error("سبد خرید شما خالی است.");
      return;
    }
    if (!selectedCustomer?.mobile && !mobile) {
      toast.error("شماره موبایل مشتری الزامی است.");
      return;
    }
    if (!selectedCustomer?.full_name && !fullName) {
      toast.error("نام و نام خانوادگی مشتری الزامی است.");
      return;
    }
    if (!selectedReturnOrder?.id && type === "sell-back") {
      toast.error("شماره سفارش بازگشتی الزامی است.");
      return;
    }
    if (!paymentType) {
      toast.error("نحوه تسویه الزامی است.");
      return;
    }
    if (type === "buy") {
      for (const item of cart) {
        if (
          item.has_making_charge_range === "true" &&
          item.making_charge_range !== undefined &&
          item.making_charge_range == 0
        ) {
          toast.error(
            `مقدار اجرت توافقی برای محصول "${item.name}" الزامی است.`
          );
          return;
        }
      }
    }
    const payload: any = {
      customer_id: selectedCustomer?.id || null,
      customer_name: selectedCustomer?.full_name || fullName,
      customer_mobile: selectedCustomer?.mobile || mobile,
      payment_type: paymentType,
      descriptions,
      order_items: cart.map((item) => {
        const itemPayload: any = {
          product_id: item.id,
          quantity: item.quantity,
        };
        if (type === "buy") {
          itemPayload.has_making_charge_range = item.has_making_charge_range;
          if (
            item.has_making_charge_range === "true" &&
            item.making_charge_range !== undefined &&
            item.making_charge_range > 0
          ) {
            itemPayload.making_charge_range = item.making_charge_range;
          }
        }

        return itemPayload;
      }),
    };

    if (type === "sell") {
      if (hasDiscount === "1" && discountCode) {
        payload.discount_code = discountCode;
        payload.discount_type = null;
        payload.discount_value = 0;
      } else if (hasDiscount === "2") {
        payload.discount_type = discountType;
        payload.discount_value = Number(discountValue.replace(/,/g, ""));
        payload.discount_code = null;
      } else {
        payload.discount_code = null;
        payload.discount_type = null;
        payload.discount_value = 0;
      }
    } else if (type === "sell-back") {
      payload.original_order_id = String(selectedReturnOrder?.id);
    }

    let apiEndpoint;
    if (type === "sell") {
      apiEndpoint = API_ENDPOINTS.ORDERS_SELL;
    } else if (type === "buy") {
      apiEndpoint = API_ENDPOINTS.ORDERS_BUY;
    } else {
      apiEndpoint = API_ENDPOINTS.ORDERS_SELL_BACK;
    }

    await callApi("post", apiEndpoint, payload);
    toast.success("سفارش با موفقیت ثبت شد.");
    resetCart();
    setMobile("");
    setFullName("");
    setSelectedCustomer(null);
    setDescriptions("");
    setDiscountCode("");
    setHasDiscount("0");
    setPaymentType(null);
    setCustomerSearchResults([]);
    setSelectedReturnOrder(null);
    setOrderId("");
    setCalculatedData({
      discount: { discount: 0 },
      subtotal: 0,
      tax: 0,
      total_price: 0,
    });
  };

  const debouncedCalculate = debounce(calculateOrder, 1000);

  useEffect(() => {
    fetchDiscountTypes();
    fetchPaymentTypes();
  }, []);

  useEffect(() => {
    if (debouncedInvoiceNumber) {
      searchReturnOrders(debouncedInvoiceNumber);
    }
  }, [debouncedInvoiceNumber]);

  useEffect(() => {
    if (debouncedMobile && debouncedMobile.length >= 2) {
      searchCustomers(debouncedMobile);
    }
  }, [debouncedMobile]);

  useEffect(() => {
    if (cart?.length !== 0) {
      debouncedCalculate();
    }
  }, [
    debouncedCart,
    debouncedDiscountCode,
    debouncedDiscountValue,
    orderTypeId,
  ]);

  const onChangeHasDiscount = (num: "0" | "1" | "2") => {
    setHasDiscount(num);
    setDiscountCode("");
    setDiscountValue("0");
  };

  return (
    <div className="bg-white p-3 rounded-lg shadow-md sticky top-4 lg:col-span-5 xl:col-span-4 col-span-12 overflow-y-auto max-h-screen pb-10 hide-scrollbar">
      <div className="flex items-center gap-1 mb-4">
        <img className="w-8 h-8" src="/images/cart.png" alt="Cart Icon" />
        <h2 className="text-xl font-bold">جزئیات سفارش</h2>
      </div>

      <CustomerInfo
        customerMode={customerMode}
        setCustomerMode={setCustomerMode}
        mobile={mobile}
        setMobile={setMobile}
        fullName={fullName}
        setFullName={setFullName}
        customerSearchResults={customerSearchResults}
        selectedCustomer={selectedCustomer}
        setSelectedCustomer={setSelectedCustomer}
      />

      <div className="pt-4 mb-4">
        <CartItemList
          cart={cart}
          onRemove={onRemove}
          onUpdateQuantity={onUpdateQuantity}
          type={type}
          calculatedItems={calculatedData?.calculated_items}
        />
      </div>

      <PaymentAndDiscount
        paymentTypes={paymentTypes}
        paymentType={paymentType}
        setPaymentType={setPaymentType}
        type={type}
        hasDiscount={hasDiscount}
        onChangeHasDiscount={onChangeHasDiscount}
        discountCode={discountCode}
        setDiscountCode={setDiscountCode}
        discountSearchResults={discountSearchResults}
        isSearchingDiscounts={isSearchingDiscounts}
        searchDiscounts={searchDiscounts}
        discountTypes={discountTypes}
        discountType={discountType}
        setDiscountType={setDiscountType}
        discountValue={discountValue}
        setDiscountValue={setDiscountValue}
      />

      {type === "sell-back" && (
        <OrderReturnSection
          orderId={orderId}
          setOrderId={setOrderId}
          orderSearchResults={orderSearchResults}
          selectedReturnOrder={selectedReturnOrder}
          setSelectedReturnOrder={setSelectedReturnOrder}
        />
      )}

      <div className="mb-4">
        <textarea
          value={descriptions}
          onChange={(e) => setDescriptions(e.target.value)}
          className="w-full border border-gray-300 rounded-lg p-2 h-20"
          placeholder="توضیحات سفارش (اختیاری)"
        />
      </div>

      <div className="rounded-lg border border-gray-200 p-3 pt-4">
        <OrderCalculations
          isCalculating={isCalculating}
          calculatedData={calculatedData}
          cartLength={cart.length}
          type={type}
        />
      </div>

      <button
        onClick={handleSubmitOrder}
        disabled={isLoading || isCalculating}
        className={`w-full bg-[#a27a25] text-white py-3 rounded-lg mt-6 font-medium  gold-btn${
          isLoading ? "opacity-70 cursor-not-allowed" : ""
        }`}
      >
        {isLoading ? "در حال ثبت..." : "ثبت سفارش"}
      </button>
    </div>
  );
};

export default OrderSummary;
