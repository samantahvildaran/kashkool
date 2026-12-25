import { faPlus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link } from "react-router";

interface DiscountsFiltersProps {
  filters: {
    name: string;
    code: string;
    is_activated: string;
    minDiscount: string;
    maxDiscount: string;
  };
  onFilterChange: (name: string, value: string) => void;
}

const DiscountsFilters = ({
  filters,
  onFilterChange,
}: DiscountsFiltersProps) => {
  return (
    <div className="bg-white p-4 rounded-lg shadow-md mb-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">جستجو و فیلتر</h2>
        <Link
          to="/discounts/create"
          className="flex items-center gap-2 px-4 py-2 bg-[#a27a25]   duration-300 text-white rounded-md transition-colors gold-btn"
        >
          ایجاد تخفیف
          <FontAwesomeIcon icon={faPlus} />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            نام تخفیف
          </label>
          <input
            name="name"
            placeholder="جستجو بر اساس نام"
            value={filters.name}
            onChange={(e) => onFilterChange("name", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            کد تخفیف
          </label>
          <input
            name="code"
            placeholder="جستجو بر اساس کد"
            value={filters.code}
            onChange={(e) => onFilterChange("code", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            وضعیت
          </label>
          <select
            name="is_activated"
            value={filters.is_activated}
            onChange={(e) => onFilterChange("is_activated", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">همه</option>
            <option value="true">فعال</option>
            <option value="false">غیرفعال</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              حداقل تخفیف
            </label>
            <input
              name="minDiscount"
              placeholder="درصد"
              value={filters.minDiscount}
              onChange={(e) => onFilterChange("minDiscount", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              type="number"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              حداکثر تخفیف
            </label>
            <input
              name="maxDiscount"
              placeholder="درصد"
              value={filters.maxDiscount}
              onChange={(e) => onFilterChange("maxDiscount", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              type="number"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiscountsFilters;
