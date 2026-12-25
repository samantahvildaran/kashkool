import { useState, useEffect } from "react";

interface ProductFilterProps {
  onFilter: (
    name: string,
    weight: string,
    minPrice: string,
    maxPrice: string
  ) => void;
  isSubmitting?: boolean;
  className?: string;
  minPriceLimit?: number;
  maxPriceLimit?: number;
}

const ProductFilter = ({
  onFilter,
  isSubmitting = false,
  className = "",
  minPriceLimit = 0,
  maxPriceLimit = 10000000000,
}: ProductFilterProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeSlider, setActiveSlider] = useState<"min" | "max" | null>(null);

  const [priceRange, setPriceRange] = useState<[number, number]>([
    minPriceLimit,
    maxPriceLimit,
  ]);
  const [name, setName] = useState("");
  const [weight, setWeight] = useState("");

  useEffect(() => {
    setPriceRange([minPriceLimit, maxPriceLimit]);
  }, [minPriceLimit, maxPriceLimit]);

  const hasActiveFilters =
    name ||
    weight ||
    priceRange[0] !== minPriceLimit ||
    priceRange[1] !== maxPriceLimit;

  const handleReset = () => {
    setName("");
    setWeight("");
    setPriceRange([minPriceLimit, maxPriceLimit]);
    onFilter("", "", String(minPriceLimit), String(maxPriceLimit));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFilter(name, weight, String(priceRange[0]), String(priceRange[1]));
  };

  const handleMinPriceChange = (value: number) => {
    if (value > priceRange[1]) {
      // اگر مقدار min از max بزرگتر شد، هر دو رو به value تنظیم کن
      setPriceRange([value, value]);
    } else {
      setPriceRange([value, priceRange[1]]);
    }
  };

  const handleMaxPriceChange = (value: number) => {
    if (value < priceRange[0]) {
      // اگر مقدار max از min کوچکتر شد، هر دو رو به value تنظیم کن
      setPriceRange([value, value]);
    } else {
      setPriceRange([priceRange[0], value]);
    }
  };

  return (
    <div
      className={`bg-gradient-to-br from-amber-50/50 to-orange-50/30 rounded-xl border border-amber-200/50 overflow-hidden transition-all duration-300 ${className}`}
    >
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-amber-50/50 transition-colors duration-200"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-400 to-orange-400 flex items-center justify-center shadow-sm">
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
              />
            </svg>
          </div>
          <div className="text-right">
            <h3 className="font-bold text-gray-800 text-sm">جستجو محصولات</h3>
            {hasActiveFilters && (
              <p className="text-xs text-amber-600 font-medium">
                فیلترهای فعال اعمال شده
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <span className="px-2 py-1 bg-amber-400 text-white text-xs font-bold rounded-full">
              {
                [
                  name,
                  weight,
                  priceRange[0] !== minPriceLimit ? "min" : "",
                  priceRange[1] !== maxPriceLimit ? "max" : "",
                ].filter(Boolean).length
              }
            </span>
          )}
          <svg
            className={`w-5 h-5 text-gray-600 transition-transform duration-300 ${
              isExpanded ? "rotate-180" : ""
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </button>

      <div
        className={`transition-all duration-300 ease-in-out ${
          isExpanded ? "pt-2 max-h-[600px] opacity-100" : "max-h-0 opacity-0"
        } overflow-hidden`}
      >
        <form onSubmit={handleSubmit} className="p-4 pt-0">
          <div className="grid sm:grid-cols-2 gap-3 mb-4">
            <div className="relative group">
              <input
                id="name"
                name="name"
                type="text"
                className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-lg outline-none transition-all duration-200 focus:border-amber-400 focus:shadow-sm text-sm peer"
                onChange={(e) => setName(e.target.value)}
                value={name}
                placeholder=" "
              />
              <label
                htmlFor="name"
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-white px-2 text-gray-500 text-sm transition-all duration-200 pointer-events-none peer-focus:top-0 peer-focus:text-xs peer-focus:text-amber-600 peer-focus:font-medium peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-amber-600"
              >
                نام محصول
              </label>
              {name && (
                <button
                  type="button"
                  onClick={() => setName("")}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>

            <div className="relative group">
              <input
                id="weight"
                name="weight"
                type="text"
                className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-lg outline-none transition-all duration-200 focus:border-amber-400 focus:shadow-sm text-sm peer"
                onChange={(e) => {
                  const val = e.target.value;
                  if (/^\d*\.?\d*$/.test(val)) {
                    setWeight(val);
                  }
                }}
                value={weight}
                placeholder=" "
              />

              <label
                htmlFor="weight"
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-white px-2 text-gray-500 text-sm transition-all duration-200 pointer-events-none peer-focus:top-0 peer-focus:text-xs peer-focus:text-amber-600 peer-focus:font-medium peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-amber-600"
              >
                وزن (گرم)
              </label>
              {weight && (
                <button
                  type="button"
                  onClick={() => setWeight("")}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>

          <div className="mb-6 bg-white rounded-lg p-4 border border-gray-200">
            <label className="block text-sm font-bold text-gray-700 mb-4">
              محدوده قیمت (ریال)
            </label>

            <div
              className="max-md:mt-10 relative h-16"
              style={{ direction: "ltr" }}
            >
              {/* Background Track */}
              <div className="absolute top-1/2 w-full h-2 bg-gray-200 rounded-full -translate-y-1/2" />

              {/* Range Highlight */}
              <div
                className="absolute top-1/2 h-2 bg-amber-400 rounded-full -translate-y-1/2"
                style={{
                  left: `${
                    ((priceRange[0] - minPriceLimit) /
                      (maxPriceLimit - minPriceLimit)) *
                    100
                  }%`,
                  width: `${
                    ((priceRange[1] - priceRange[0]) /
                      (maxPriceLimit - minPriceLimit)) *
                    100
                  }%`,
                }}
              />

              {/* Tooltip Min */}
              <div
                className="absolute -top-6 left-0 transform -translate-x-1/2 bg-amber-500 text-white text-xs font-bold py-1 px-2 rounded shadow-md"
                style={{
                  left: `${
                    ((priceRange[0] - minPriceLimit) /
                      (maxPriceLimit - minPriceLimit)) *
                    100
                  }%`,
                  zIndex: 10,
                }}
              >
                {priceRange[0].toLocaleString().replaceAll(",", "/")}
              </div>

              {/* Tooltip Max */}
              <div
                className="absolute -top-6 left-0 transform -translate-x-1/2 bg-amber-500 text-white text-xs font-bold py-1 px-2 rounded shadow-md"
                style={{
                  left: `${
                    ((priceRange[1] - minPriceLimit) /
                      (maxPriceLimit - minPriceLimit)) *
                    100
                  }%`,
                  zIndex: 10,
                }}
              >
                {priceRange[1].toLocaleString().replaceAll(",", "/")}
              </div>

              {/* Min Input */}
              <input
                type="range"
                min={minPriceLimit}
                max={maxPriceLimit}
                step={10000}
                value={priceRange[0]}
                onChange={(e) => handleMinPriceChange(Number(e.target.value))}
                onMouseDown={() => setActiveSlider("min")}
                onTouchStart={() => setActiveSlider("min")}
                onMouseUp={() => setActiveSlider("max")}
                onTouchEnd={() => setActiveSlider("max")}
                className="absolute top-0 left-0 w-full h-full bg-transparent appearance-none pointer-events-auto"
                style={{
                  zIndex: activeSlider === "min" ? 40 : 30,
                }}
              />

              {/* Max Input */}
              <input
                type="range"
                min={minPriceLimit}
                max={maxPriceLimit}
                step={10000}
                value={priceRange[1]}
                onChange={(e) => handleMaxPriceChange(Number(e.target.value))}
                onMouseDown={() => setActiveSlider("max")}
                onTouchStart={() => setActiveSlider("max")}
                onMouseUp={() => setActiveSlider("min")}
                onTouchEnd={() => setActiveSlider("min")}
                className="absolute top-0 left-0 w-full h-full bg-transparent appearance-none pointer-events-auto"
                style={{
                  zIndex: activeSlider === "max" ? 40 : 30,
                }}
              />
            </div>

            {/* Label زیر اسلایدر */}
            <div className="flex justify-between text-sm mt-6 text-gray-700 font-medium">
              <div>
                حداکثر:{" "}
                <span className="font-bold text-amber-600">
                  {priceRange[1].toLocaleString().replaceAll(",", "/")} ریال
                </span>
              </div>
              <div>
                حداقل:{" "}
                <span className="font-bold text-amber-600">
                  {priceRange[0].toLocaleString().replaceAll(",", "/")} ریال
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-gradient-to-r from-amber-400 to-amber-500 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed text-white py-3 px-4 rounded-lg font-medium text-sm shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  <span>در حال اعمال...</span>
                </>
              ) : (
                <>
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span>جستجو محصول</span>
                </>
              )}
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                disabled={isSubmitting}
                className="px-4 py-3 bg-white border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 rounded-lg font-medium text-sm transition-all duration-200 flex items-center gap-2"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                <span>پاک کردن</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductFilter;
