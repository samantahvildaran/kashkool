// @ts-nocheck
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router";
import useApi from "../../hooks/useApi";
import useDebounce from "../../hooks/useDebounce";
import { Coins, TrendingUp, Sparkles } from "lucide-react";
import { NumericFormat } from "react-number-format";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { useAboutUsQuery } from "../../services/query/authQuery";

const LoadingSpinner = ({ className }: { className: string }) => (
  <div
    className={`inline-block animate-spin rounded-full border-2 border-solid border-current border-r-transparent ${className}`}
  />
);

interface InvestmentProps {
  type?: "gold" | "silver";
}

const Investment: React.FC<InvestmentProps> = ({ type = "gold" }) => {
  const navigate = useNavigate();
  const [amount, setAmount] = useState<string>("");
  const [weight, setWeight] = useState<string>("");
  const [canSell, setCanSell] = useState<boolean>(false); // موجودی کافی نیست
  const [manualWeight, setManualWeight] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [typeSlug, setTypeSlug] = useState<"buy" | "sell">("buy");

  const { callApi } = useApi<any>();
  const { data: settings } = useAboutUsQuery();

  const debouncedAmount = useDebounce(amount, 1200);
  const debouncedWeight = useDebounce(weight, 1200);
  const skipNextCalc = useRef(false);

  const getCalculateEndpoint = () =>
    type === "silver"
      ? API_ENDPOINTS.CALCULATE_SILVER
      : API_ENDPOINTS.CALCULATE_MELTED;

  const getCalculatePriceEndpoint = () =>
    type === "silver"
      ? API_ENDPOINTS.CALCULATE_SILVER_PRICE
      : API_ENDPOINTS.CALCULATE_MELTED_PRICE;

  const getNavigationPath = () => "/melted";

  const getTitle = () =>
    type === "silver" ? "سرمایه‌گذاری در نقره" : "سرمایه‌گذاری در طلا";

  // منطق نهایی: 1 = بسته، 0 = باز
  const isBuyClosed =
    type === "silver"
      ? settings?.data?.close_buy_silver_melted === 1
      : settings?.data?.close_buy_gold_melted === 1;

  const isSellClosed =
    type === "silver"
      ? settings?.data?.close_sell_silver_melted === 1
      : settings?.data?.close_sell_gold_melted === 1;

  const isSellGloballyClosed =
    settings?.data?.close_sell_for_all_products === 1;

  const hasValidInput = amount && weight && amount !== "0" && weight !== "0";

  const isSubmitDisabled =
    isLoading ||
    !hasValidInput ||
    (typeSlug === "buy" && isBuyClosed) ||
    (typeSlug === "sell" && (isSellGloballyClosed || isSellClosed || canSell));

  // محاسبات API
  const calculateMeltedPrice = async () => {
    if (!amount || amount === "0") {
      setWeight("0");
      return;
    }

    setIsLoading(true);
    try {
      const response = await callApi(
        "get",
        `${getCalculateEndpoint()}?price=${amount.replace(
          /,/g,
          ""
        )}&type_slug=${typeSlug}&type=${type}`
      );

      if (response.success) {
        const data = response.data;
        setCanSell(!data?.can_submit_order);
        if (data.weight !== undefined) {
          skipNextCalc.current = true;
          setWeight(String(data.weight));
        }
      }
    } catch (err) {
      console.error("API Call Error:", err);
    } finally {
      setIsLoading(false);
    }
  };
  const persianToEnglish = (str: string) => {
    if (!str) return str;
    const map: Record<string, string> = {
      "۰": "0",
      "۱": "1",
      "۲": "2",
      "۳": "3",
      "۴": "4",
      "۵": "5",
      "۶": "6",
      "۷": "7",
      "۸": "8",
      "۹": "9",
    };
    return str.replace(/[۰-۹]/g, (w) => map[w]);
  };

  const calculatePriceFromWeight = async () => {
    if (!weight || weight === "0") {
      setAmount("0");
      return;
    }

    setIsLoading(true);
    try {
      const response = await callApi(
        "get",
        `${getCalculatePriceEndpoint()}?weight=${weight}&type_slug=${typeSlug}&type=${type}`
      );

      if (response.success) {
        const data = response.data;
        setCanSell(!data?.can_submit_order);
        if (data.calculated_price !== undefined) {
          skipNextCalc.current = true;
          setAmount(String(data.calculated_price));
        }
      }
    } catch (err) {
      console.error("API Call Error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Effects
  useEffect(() => {
    if (skipNextCalc.current) {
      skipNextCalc.current = false;
      return;
    }
    if (debouncedAmount && !manualWeight) {
      calculateMeltedPrice();
    }
  }, [debouncedAmount]);

  useEffect(() => {
    if (skipNextCalc.current) {
      skipNextCalc.current = false;
      return;
    }
    if (debouncedWeight && manualWeight) {
      calculatePriceFromWeight();
    }
  }, [debouncedWeight]);

  useEffect(() => {
    setAmount("");
    setWeight("");
    setManualWeight(false);
    setCanSell(false);
    setIsLoading(false);
    skipNextCalc.current = false;
  }, [typeSlug]);

  const submitBuy = () => {
    if (isSubmitDisabled) return;

    const engAmount = persianToEnglish(amount);
    const engWeight = persianToEnglish(weight);

    navigate(
      `${getNavigationPath()}?weight=${engWeight}&amount=${engAmount.replace(
        /,/g,
        ""
      )}&type=${type}`,
      { state: { type_slug: typeSlug } }
    );
  };

  const colors =
    type === "silver"
      ? {
          bgGradient: "bg-gradient-to-r from-gray-500 to-gray-700",
        }
      : {
          bgGradient: "bg-grad-gold",
        };

  return (
    <div className="shrink-0 md:basis-1/2 max-md:w-full md:px-6 py-12 max-md:py-6">
      <div className="flex flex-col justify-center items-center gap-y-12">
        <div className="text-center space-y-6 max-w-2xl">
          <h2 className="text-xl text-gray-600 md:text-3xl font-bold">
            {getTitle()}
          </h2>
        </div>

        <div className="w-full bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
          {/* تب خرید / فروش */}
          <div className="relative bg-gradient-to-r from-gray-50 to-gray-100">
            <div className="flex relative z-10">
              <button
                onClick={() => setTypeSlug("buy")}
                className={`flex-1 py-4 px-6 text-base font-semibold relative transition-all ${
                  typeSlug === "buy"
                    ? "text-white"
                    : "text-gray-600 hover:text-gray-800"
                }`}
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  <TrendingUp className="w-4 h-4" /> خرید شما
                </span>
                {typeSlug === "buy" && (
                  <div className={`absolute inset-0 ${colors.bgGradient}`} />
                )}
              </button>

              <button
                onClick={() => setTypeSlug("sell")}
                className={`flex-1 py-4 px-6 text-base font-semibold relative transition-all ${
                  typeSlug === "sell"
                    ? "text-white"
                    : "text-gray-600 hover:text-gray-800"
                }`}
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {type === "silver" ? (
                    <Sparkles className="w-4 h-4" />
                  ) : (
                    <Coins className="w-4 h-4" />
                  )}
                  فروش شما
                </span>
                {typeSlug === "sell" && (
                  <div className={`absolute inset-0 ${colors.bgGradient}`} />
                )}
              </button>
            </div>
          </div>

          <div className="p-8 max-md:p-4 space-y-8">
            {/* مبلغ */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-gray-700">
                  مبلغ (ریال)
                </label>
                {amount && weight && (
                  <div className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                    معادل {weight} گرم
                  </div>
                )}
              </div>
              <NumericFormat
                dir="ltr"
                placeholder="مبلغ سرمایه‌گذاری خود را وارد کنید"
                value={amount}
                onValueChange={(values) => {
                  setManualWeight(false);
                  setAmount(persianToEnglish(values.value));
                }}
                className="w-full p-4 text-center border-2 border-gray-200 rounded-2xl font-bold text-gray-800 focus:border-blue-500 transition-colors"
                thousandSeparator="/"
                disabled={isLoading}
                inputMode="numeric"
              />
            </div>

            {/* وزن */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-gray-700">
                وزن (گرم)
              </label>
              <input
                dir="ltr"
                type="number"
                placeholder={`وزن ${
                  type === "silver" ? "نقره" : "طلا"
                } مورد نظر را وارد کنید`}
                value={weight}
                onChange={(e) => {
                  setManualWeight(true);
                  setWeight(persianToEnglish(e.target.value));
                }}
                disabled={isLoading}
                className="w-full p-4 text-center border-2 border-gray-200 rounded-2xl font-bold text-gray-800 focus:border-blue-500 transition-colors"
                inputMode="numeric"
              />
            </div>

            {isLoading && (
              <div className="flex justify-center py-6">
                <div className="flex items-center gap-3 bg-gradient-to-r from-blue-50 to-amber-50 px-6 py-3 rounded-full">
                  <LoadingSpinner className="h-5 w-5 text-blue-600" />
                  <span className="text-sm font-medium text-gray-700">
                    در حال محاسبه...
                  </span>
                </div>
              </div>
            )}

            {/* دکمه اصلی یا پیام بسته بودن */}
            <div className="pt-4">
              {typeSlug === "buy" ? (
                /* خرید */
                isBuyClosed ? (
                  <div className="w-full py-4 text-center rounded-2xl bg-red-100 text-red-700 font-bold text-lg">
                    خرید {type === "silver" ? "نقره آب‌شده" : "طلای آب‌شده"}{" "}
                    موقتاً بسته است
                  </div>
                ) : !hasValidInput || isLoading ? (
                  <button
                    
                    className={`w-full py-4 rounded-2xl text-white font-bold ${colors.bgGradient} `}
                  >
                    خرید کنید
                  </button>
                ) : (
                  <button
                    onClick={submitBuy}
                    className={`w-full py-4 rounded-2xl text-white font-bold ${colors.bgGradient} hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300`}
                  >
                    خرید کنید
                  </button>
                )
              ) : (
                /* فروش */
                <>
                  {isSellGloballyClosed ? (
                    <div className="w-full py-4 text-center rounded-2xl bg-red-100 text-red-700 font-bold text-lg">
                      فروش تمامی محصولات موقتاً بسته است
                    </div>
                  ) : isSellClosed ? (
                    <div className="w-full py-4 text-center rounded-2xl bg-red-100 text-red-700 font-bold text-lg">
                      فروش {type === "silver" ? "نقره آب‌شده" : "طلای آب‌شده"}{" "}
                      موقتاً بسته است
                    </div>
                  ) : canSell ? (
                    <div className="w-full py-4 text-center rounded-2xl bg-orange-100 text-orange-700 font-bold">
                      موجودی کافی برای فروش ندارید
                    </div>
                  ) : !hasValidInput || isLoading ? (
                    <button
                      
                      className={`w-full py-4 rounded-2xl text-white font-bold ${colors.bgGradient} `}
                    >
                      بفروشید
                    </button>
                  ) : (
                    <button
                      onClick={submitBuy}
                      className={`w-full py-4 rounded-2xl text-white font-bold ${colors.bgGradient} hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300`}
                    >
                      بفروشید
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Investment;
