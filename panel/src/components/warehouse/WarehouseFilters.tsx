import { useState, useEffect } from "react";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import DateObject from "react-date-object";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faEraser } from "@fortawesome/free-solid-svg-icons";

interface WarehouseFiltersProps {
  filters: {
    product_name: string;
    created_at_from: string;
    created_at_to: string;
    quantity_from: string;
    quantity_to: string;
    created_at_from_display: DateObject | null;
    created_at_to_display: DateObject | null;
  };
  onFilterChange: (name: string, value: any) => void;
  onResetFilters: () => void;
  onApplyFilters: (newFilters: WarehouseFiltersProps["filters"]) => void; // اصلاح شده
}

const WarehouseFilters = ({
  filters,
  onResetFilters,
  onApplyFilters,
}: WarehouseFiltersProps) => {
  const [tempFilters, setTempFilters] = useState(filters);

  // وقتی props.filters تغییر کرد، tempFilters رو هم به‌روزرسانی کن
  useEffect(() => {
    setTempFilters(filters);
  }, [filters]);

  const handleTempFilterChange = (name: string, value: any) => {
    setTempFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleApplyFiltersClick = () => {
    // مستقیماً tempFilters رو به parent بفرست
    onApplyFilters(tempFilters);
  };

  const handleResetFiltersClick = () => {
    const resetValues = {
      product_name: "",
      created_at_from: "",
      created_at_to: "",
      quantity_from: "",
      quantity_to: "",
      created_at_from_display: null,
      created_at_to_display: null,
    };
    setTempFilters(resetValues);
    onResetFilters();
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-md mb-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">جستجو و فیلتر</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-4">
        {/* نام محصول */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">نام محصول</label>
          <input
            type="text"
            value={tempFilters.product_name}
            onChange={(e) => handleTempFilterChange("product_name", e.target.value)}
            placeholder="جستجو بر اساس نام محصول"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* از تاریخ */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">از تاریخ</label>
          <DatePicker
            calendar={persian}
            locale={persian_fa}
            value={tempFilters.created_at_from_display}
            onChange={(value: DateObject | null) => {
              const miladi = value?.toDate()?.toISOString().slice(0, 10) || "";
              handleTempFilterChange("created_at_from", miladi);
              handleTempFilterChange("created_at_from_display", value);
            }}
            calendarPosition="bottom-center"
            placeholder="انتخاب تاریخ"
            inputClass="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* تا تاریخ */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">تا تاریخ</label>
          <DatePicker
            calendar={persian}
            locale={persian_fa}
            value={tempFilters.created_at_to_display}
            onChange={(value: DateObject | null) => {
              const miladi = value?.toDate()?.toISOString().slice(0, 10) || "";
              handleTempFilterChange("created_at_to", miladi);
              handleTempFilterChange("created_at_to_display", value);
            }}
            calendarPosition="bottom-center"
            placeholder="انتخاب تاریخ"
            inputClass="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* حداقل تعداد */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">حداقل تعداد</label>
          <input
            type="number"
            step="0.01"
            value={tempFilters.quantity_from}
            onChange={(e) => handleTempFilterChange("quantity_from", e.target.value)}
            placeholder="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* حداکثر تعداد */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">حداکثر تعداد</label>
          <input
            type="number"
            step="0.01"
            value={tempFilters.quantity_to}
            onChange={(e) => handleTempFilterChange("quantity_to", e.target.value)}
            placeholder="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* دکمه های اعمال فیلتر */}
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
        <button
          onClick={handleResetFiltersClick}
          className="flex items-center gap-2 px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-md transition-colors duration-300"
        >
          <FontAwesomeIcon icon={faEraser} />
          پاک کردن فیلترها
        </button>
        <button
          onClick={handleApplyFiltersClick}
          className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors duration-300"
        >
          <FontAwesomeIcon icon={faSearch} />
          جستجو
        </button>
      </div>
    </div>
  );
};

export default WarehouseFilters;
