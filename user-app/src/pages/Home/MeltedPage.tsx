/* eslint-disable @typescript-eslint/no-explicit-any */
import { useLocation, useNavigate, useSearchParams } from "react-router";
import MainLayout from "../../components/MainLayout";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import useApi from "../../hooks/useApi";
import { useEffect, useState } from "react";
import type { SpotPrice, DeliveryMethod } from "../../utils/types/common.types";
import DeliveryStep from "../../components/cart/DeliveryStep";
import { toast } from "react-toastify";
import { useAboutUsQuery } from "../../services/query/authQuery";
import { useUserMaximumPrice } from "../../hooks/useUserMaximumPrice";

function MeltedPage() {
  const location = useLocation();
  const pathState = location?.state;
  const { callApi } = useApi<any>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const weight = searchParams.get("weight");
  const amount = searchParams.get("amount");
  const type = searchParams.get("type");
  const [spotPrice, setSpotPrice] = useState<SpotPrice>();
  const [step, setStep] = useState<"summary" | "delivery">("summary");

  const [deliveryMethods, setDeliveryMethods] = useState<DeliveryMethod[]>([]);
  const [deliveryId, setDeliveryId] = useState<number | null>(null);
  const [address, setAddress] = useState("");
  const [provinceId, setProvinceId] = useState<number | null>(null);
  const [cityId, setCityId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchSpotPrice = async () => {
    try {
      const response = await callApi(
        "get",
        API_ENDPOINTS.SPOT_PRICE +
          `&type_slug=${pathState?.type_slug || "buy"}&type=${searchParams.get(
            "type"
          )}`
      );
      if (response.success) {
        setSpotPrice(response.data);
      }
    } catch (error) {
      console.error("Error fetching spot price:", error);
    }
  };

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
    fetchSpotPrice();
    fetchDeliveryMethods();
  }, []);

  const submitHandler = async () => {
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
          descriptions: "سفارش آبشده از فروشگاه آنلاین",
          weight: weight,
          delivery_id: deliveryId?.toString(),
          address: address,
          province_city_id: cityId,
          type_slug: pathState?.type_slug || "buy",
        };
      } else {
        payload = {
          descriptions: "سفارش آبشده از فروشگاه آنلاین",
          weight: weight,
          delivery_id: deliveryId?.toString(),
          type_slug: pathState?.type_slug || "buy",
        };
      }

      const response = await callApi(
        "post",
        type === "silver"
          ? API_ENDPOINTS.STORE_SILVER
          : API_ENDPOINTS.STORE_MELTED_CART,
        payload
      );

      if (response.success) {
        if (selectedMethod?.type?.slug === "delivery_type_post") {
          navigate("/payment/melted/success", { state: { response } });
        } else {
          navigate("/payment/melted/success?type=physical", {
            state: { response },
          });
        }
      }
    } catch (error) {
      console.error("Submit error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const { data: settings } = useAboutUsQuery();
  const { data: userMaxPrice } = useUserMaximumPrice();

  const totalAmount = Number(amount);

  const userMaximumPrice = parseFloat(userMaxPrice?.maximum_price || "0");
  const isAboveUserMaximum =
    userMaximumPrice > 0 && totalAmount > userMaximumPrice;

  const globalMaximumPrice = parseFloat(settings?.data?.maximum_price || "0");
  const isAboveGlobalMaximum =
    globalMaximumPrice > 0 && totalAmount > globalMaximumPrice;

  const outOfMaximumPrice = isAboveUserMaximum || isAboveGlobalMaximum;

  const getMaxPriceMessage = () => {
    if (isAboveUserMaximum) {
      return `حداکثر مبلغ ${
        pathState?.type_slug === "buy" ? "خرید" : "فروش"
      } شما ${userMaximumPrice.toLocaleString().replaceAll(",", "/")} ریال می‌باشد`;
    }
    if (isAboveGlobalMaximum) {
      return `سقف ${
        pathState?.type_slug === "buy" ? "خرید" : "فروش"
      } بیش از حد مجاز ${globalMaximumPrice.toLocaleString().replaceAll(",", "/")} ریال است`;
    }
    return `ادامه فرآیند ${pathState?.type_slug === "buy" ? "خرید" : "فروش"}`;
  };

  const SummaryStep = () => (
    <div className="p-4 space-y-2 container mx-auto">
      <div className="border border-dashed border-gray-400 rounded-xl p-5 text-sm">
        <div className="w-full flex items-center justify-between border-b border-gray-300 py-4 px-2">
          <span>محصول</span>
          <span>قیمت کل</span>
        </div>
        <div className="w-full flex items-center justify-between border-b border-gray-300 py-4 px-2">
          <span>مظنه امروز</span>
          <span className="text-base font-semibold text-[#051061]">
            {spotPrice && Number(spotPrice?.price)?.toLocaleString().replaceAll(",", "/")} ریال
          </span>
        </div>
        <div className="w-full flex items-center justify-between border-b border-gray-300 py-4 px-2">
          <span>وزن درخواستی</span>
          <span className="text-base font-semibold text-[#051061]">
            {weight} گرم
          </span>
        </div>
        <div className="w-full flex items-center justify-between border-b border-gray-300 py-4 px-2">
          <span>مبلغ کل</span>
          <span className="text-base font-semibold text-[#051061]">
            {Number(amount).toLocaleString().replaceAll(",", "/")} ریال
          </span>
        </div>
        <div className="w-full flex items-center justify-between py-4 px-2 font-semibold text-base text-green-600">
          <span>مجموع</span>
          <span>{Number(amount).toLocaleString().replaceAll(",", "/")} ریال</span>
        </div>
      </div>
      <button
        disabled={outOfMaximumPrice}
        onClick={() => setStep("delivery")}
        className={`w-full p-3 bg-green-600 text-white rounded-xl mt-4 transition-all duration-200 ${
          outOfMaximumPrice
            ? "opacity-70 cursor-not-allowed"
            : "hover:bg-green-700"
        }`}
      >
        {getMaxPriceMessage()}
      </button>
    </div>
  );

  return (
    <MainLayout
      icon={<div></div>}
      title={`${
        type === "silver"
          ? `${
              pathState.type_slug === "buy"
                ? "خرید آبشده نقره"
                : "فروش آبشده نقره"
            }`
          : `${
              pathState.type_slug === "buy"
                ? "خرید آبشده طلا"
                : "فروش آبشده طلا"
            }`
      }`}
    >
      {step === "summary" ? (
        <SummaryStep />
      ) : (
        <div className="p-4 space-y-2 container mx-auto">
          <DeliveryStep
            onBackToCart={() => setStep("summary")}
            onSubmitOrder={submitHandler}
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
        </div>
      )}
    </MainLayout>
  );
}

export default MeltedPage;
