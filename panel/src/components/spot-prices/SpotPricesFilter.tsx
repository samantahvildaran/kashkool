/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import moment from "jalali-moment";

interface SpotPricesFiltersProps {
  filters: {
    from_date: string;
    to_date: string;
    is_representative: string; // "true" | "false"
  };
  onFilterChange: (name: string, value: string) => void;
  applyFilters?: () => void;
}

const SpotPricesFilters = ({
  filters,
  onFilterChange,
  applyFilters,
}: SpotPricesFiltersProps) => {
  const [dateError, setDateError] = useState<string>("");

  const p2e = (es: string): string =>
    es.replace(/[۰-۹]/g, (d) =>
      String.fromCharCode("۰۱۲۳۴۵۶۷۸۹".indexOf(d) + 48)
    );

  const handleDateChange = (name: string, value: any) => {
    if (!value) {
      onFilterChange(name, "");
      setDateError("");
      return;
    }

    const formatted = moment(
      p2e(value.format("jYYYY/jMM/jDD")),
      "jYYYY/jMM/jDD"
    ).format("YYYY-MM-DD");

    if (name === "to_date" && filters.from_date) {
      // بررسی اینکه to_date >= from_date
      const from = moment(filters.from_date, "YYYY-MM-DD");
      const to = moment(formatted, "YYYY-MM-DD");

      if (to.isBefore(from)) {
        setDateError("تاریخ «تا» نمی‌تواند قبل از تاریخ «از» باشد.");
        return;
      }
    }

    if (name === "from_date" && filters.to_date) {
      // اگر from_date تغییر کرد و قبلاً to_date تنظیم شده بود، دوباره بررسی کنیم
      const from = moment(formatted, "YYYY-MM-DD");
      const to = moment(filters.to_date, "YYYY-MM-DD");

      if (to.isBefore(from)) {
        setDateError("تاریخ «تا» باید مساوی یا بعد از تاریخ «از» باشد.");
        return;
      }
    }

    setDateError("");
    onFilterChange(name, formatted);
  };


  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">فیلتر مظنه‌ها</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        {/* نوع بازار
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            نوع بازار
          </label>
          <Select
            options={representativeOptions}
            value={representativeOptions.find(
              (opt) => opt.value === filters.is_representative
            )}
            onChange={(selected) =>
              onFilterChange("is_representative", selected?.value || "")
            }
            placeholder="انتخاب نوع..."
            className="text-right"
            isSearchable={false}
          />
        </div> */}

        {/* از تاریخ */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            از تاریخ
          </label>
          <DatePicker
            calendar={persian}
            locale={persian_fa}
            value={
              filters.from_date
                ? moment(filters.from_date).format("jYYYY/jMM/jDD")
                : ""
            }
            onChange={(val) => handleDateChange("from_date", val)}
            calendarPosition="bottom-center"
            inputClass="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="انتخاب تاریخ"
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
            value={
              filters.to_date
                ? moment(filters.to_date).format("jYYYY/jMM/jDD")
                : ""
            }
            onChange={(val) => handleDateChange("to_date", val)}
            calendarPosition="bottom-center"
            inputClass={`w-full px-3 py-2 border ${
              dateError ? "border-red-500" : "border-gray-300"
            } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
            placeholder="انتخاب تاریخ"
          />
          {dateError && (
            <p className="text-red-500 text-sm mt-1">{dateError}</p>
          )}
        </div>

        {/* دکمه اعمال (اختیاری) */}
        {applyFilters && (
          <div className="flex justify-end md:col-span-3">
            <button
              onClick={applyFilters}
              className="bg-[#a27a25] text-white px-6 py-2 rounded-lg gold-btn"
            >
              اعمال فیلتر
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default SpotPricesFilters;
