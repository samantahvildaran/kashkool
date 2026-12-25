import PrintBtn from "../ui/PrintBtn";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import DateObject from "react-date-object";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faEraser } from "@fortawesome/free-solid-svg-icons";

interface GoldTransferFiltersProps {
  filters: {
    transfer_code: string;
    customer_name: string;
    customer_mobile: string;
    supplier: string;
    gold_weight_from: string;
    gold_weight_to: string;
    transfer_date_from: string;
    transfer_date_to: string;
    transfer_date_from_display: DateObject | null;
    transfer_date_to_display: DateObject | null;
  };
  onFilterChange: (name: string, value: any) => void;
  onResetFilters: () => void;
  onApplyFilters: () => void;
}

const GoldTransferFilters = ({
  filters,
  onFilterChange,
  onResetFilters,
  onApplyFilters,
}: GoldTransferFiltersProps) => {
  const [tempFilters, setTempFilters] = useState(filters);

  const handleTempFilterChange = (name: string, value: any) => {
    setTempFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleApplyFilters = () => {
    Object.keys(tempFilters).forEach(key => {
      onFilterChange(key, tempFilters[key as keyof typeof tempFilters]);
    });
    onApplyFilters();
  };

  const handleResetFilters = () => {
    const resetValues = {
      transfer_code: "",
      customer_name: "",
      customer_mobile: "",
      supplier: "",
      gold_weight_from: "",
      gold_weight_to: "",
      transfer_date_from: "",
      transfer_date_to: "",
      transfer_date_from_display: null,
      transfer_date_to_display: null,
    };
    setTempFilters(resetValues);
    onResetFilters();
  };

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">جستجو و فیلتر</h2>
        <div className="flex gap-3">
          <PrintBtn />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4 mb-4">
        {/* کد انتقال */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            کد انتقال
          </label>
          <input
            type="text"
            value={tempFilters.transfer_code}
            onChange={(e) => handleTempFilterChange("transfer_code", e.target.value)}
            placeholder="جستجو کد انتقال"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* نام مشتری */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            نام مشتری
          </label>
          <input
            type="text"
            value={tempFilters.customer_name}
            onChange={(e) => handleTempFilterChange("customer_name", e.target.value)}
            placeholder="نام مشتری"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* شماره موبایل مشتری */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            موبایل مشتری
          </label>
          <input
            type="text"
            value={tempFilters.customer_mobile}
            onChange={(e) => handleTempFilterChange("customer_mobile", e.target.value)}
            placeholder="شماره موبایل"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* تامین کننده */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            تامین کننده
          </label>
          <input
            type="text"
            value={tempFilters.supplier}
            onChange={(e) => handleTempFilterChange("supplier", e.target.value)}
            placeholder="نام تامین کننده"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* از تاریخ */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            از تاریخ
          </label>
          <DatePicker
            calendar={persian}
            locale={persian_fa}
            value={tempFilters.transfer_date_from_display}
            onChange={(value: DateObject | null) => {
              const miladi = value?.toDate()?.toISOString().slice(0, 10) || "";
              handleTempFilterChange("transfer_date_from", miladi);
              handleTempFilterChange("transfer_date_from_display", value);
            }}
            calendarPosition="bottom-center"
            placeholder="انتخاب تاریخ"
            inputClass="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* تا تاریخ */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            تا تاریخ
          </label>
          <DatePicker
            calendar={persian}
            locale={persian_fa}
            value={tempFilters.transfer_date_to_display}
            onChange={(value: DateObject | null) => {
              const miladi = value?.toDate()?.toISOString().slice(0, 10) || "";
              handleTempFilterChange("transfer_date_to", miladi);
              handleTempFilterChange("transfer_date_to_display", value);
            }}
            calendarPosition="bottom-center"
            placeholder="انتخاب تاریخ"
            inputClass="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* حداقل گرم طلا */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            حداقل گرم طلا
          </label>
          <input
            type="number"
            step="0.01"
            value={tempFilters.gold_weight_from}
            onChange={(e) => handleTempFilterChange("gold_weight_from", e.target.value)}
            placeholder="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* حداکثر گرم طلا */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            حداکثر گرم طلا
          </label>
          <input
            type="number"
            step="0.01"
            value={tempFilters.gold_weight_to}
            onChange={(e) => handleTempFilterChange("gold_weight_to", e.target.value)}
            placeholder="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* دکمه های اعمال فیلتر */}
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
        <button
          onClick={handleResetFilters}
          className="flex items-center gap-2 px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-md transition-colors duration-300"
        >
          <FontAwesomeIcon icon={faEraser} />
          پاک کردن فیلترها
        </button>
        <button
          onClick={handleApplyFilters}
          className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors duration-300"
        >
          <FontAwesomeIcon icon={faSearch} />
          جستجو
        </button>
      </div>
    </>
  );
};

export default GoldTransferFilters;