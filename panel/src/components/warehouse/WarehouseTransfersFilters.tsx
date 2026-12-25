import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import DateObject from "react-date-object";
import UserSelector from "./UserSelector";

interface WarehouseTransfersFiltersProps {
  filters: {
    product_name: string;
    user_id: string;
    direction: string;
    transfer_date_from: string; // میلادی برای سرور
    transfer_date_to: string;
    transfer_date_from_display: DateObject | null; // شمسی برای نمایش
    transfer_date_to_display: DateObject | null;
    include_summary: boolean;
  };
  onFilterChange: (name: string, value: string | boolean | DateObject | null) => void;
}

const WarehouseTransfersFilters = ({
  filters,
  onFilterChange,
}: WarehouseTransfersFiltersProps) => {
  return (
    <div className="bg-white p-4 rounded-lg shadow-md mb-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">جستجو و فیلتر</h2>
        <div className="flex items-center gap-3">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={filters.include_summary}
              onChange={(e) => onFilterChange("include_summary", e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="mr-2 text-sm text-gray-700">نمایش خلاصه</span>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* نام محصول */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            نام محصول
          </label>
          <input
            name="product_name"
            placeholder="جستجو بر اساس نام محصول"
            value={filters.product_name}
            onChange={(e) => onFilterChange("product_name", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* انتخاب کاربر */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            کاربر
          </label>
          <UserSelector
            selectedUserId={filters.user_id ? parseInt(filters.user_id) : null}
            onUserSelect={(userId) => onFilterChange("user_id", userId ? userId.toString() : "")}
            placeholder="انتخاب کاربر..."
          />
        </div>

        {/* نوع انتقال */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            نوع انتقال
          </label>
          <select
            name="direction"
            value={filters.direction}
            onChange={(e) => onFilterChange("direction", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">همه</option>
            <option value="warehouse_to_inventory">عمده به خرده</option>
            <option value="inventory_to_warehouse">خرده به عمده</option>
          </select>
        </div>

        {/* از تاریخ */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            از تاریخ
          </label>
          <DatePicker
            calendar={persian}
            locale={persian_fa}
            value={filters.transfer_date_from_display}
            onChange={(value: DateObject | null) => {
              const miladi = value?.toDate()?.toISOString().slice(0, 10) || "";
              onFilterChange("transfer_date_from", miladi);
              onFilterChange("transfer_date_from_display", value);
            }}
            calendarPosition="bottom-center"
            placeholder="تاریخ شمسی"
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
            value={filters.transfer_date_to_display}
            onChange={(value: DateObject | null) => {
              const miladi = value?.toDate()?.toISOString().slice(0, 10) || "";
              onFilterChange("transfer_date_to", miladi);
              onFilterChange("transfer_date_to_display", value);
            }}
            calendarPosition="bottom-center"
            placeholder="تاریخ شمسی"
            inputClass="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>
    </div>
  );
};

export default WarehouseTransfersFilters;