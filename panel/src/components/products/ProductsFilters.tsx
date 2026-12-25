import { faPlus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link } from "react-router";
import { ExportIcon } from "../ui/icons";
import useExport from "../../hooks/useExport";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { NumericFormat } from "react-number-format";
import PrintBtn from "../ui/PrintBtn";

interface ProductsFiltersProps {
  filters: {
    name: string;
    is_activated: boolean | null;
    is_special: boolean | null;
    minPrice: string;
    maxPrice: string;
    fineness: string;
    weight: string;
    is_available: string;
  };
  onFilterChange: (name: string, value: string | boolean | null) => void;
}

const ProductsFilters = ({ filters, onFilterChange }: ProductsFiltersProps) => {
  const { handleExport } = useExport();

  const handleExportClick = () => {
    handleExport(API_ENDPOINTS.PRODUCTS, filters, "products.xlsx");
  };

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">جستجو و فیلتر</h2>
        <div className="flex gap-3">
          <Link
            to="/products/create"
            className="flex items-center gap-2 px-4 py-2 bg-[#a27a25]   duration-300 text-white rounded-md transition-colors gold-btn"
          >
            ایجاد محصول
            <FontAwesomeIcon icon={faPlus} />
          </Link>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            نام محصول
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
            وضعیت
          </label>
          <select
            name="is_activated"
            value={
              filters.is_activated === null
                ? ""
                : filters.is_activated.toString()
            }
            onChange={(e) => {
              const value = e.target.value;
              onFilterChange(
                "is_activated",
                value === "" ? null : value === "true"
              );
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">همه وضعیت‌ها</option>
            <option value="true">فعال</option>
            <option value="false">غیرفعال</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            ویژه
          </label>
          <select
            name="is_special"
            value={
              filters.is_special === null ? "" : filters.is_special.toString()
            }
            onChange={(e) => {
              const value = e.target.value;
              onFilterChange(
                "is_special",
                value === "" ? null : value === "true"
              );
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">همه</option>
            <option value="true">ویژه</option>
            <option value="false">غیر ویژه</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            عیار
          </label>
          <input
            name="fineness"
            placeholder="عیار"
            value={filters.fineness}
            onChange={(e) => onFilterChange("fineness", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            type="number"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              حداقل قیمت
            </label>
            <NumericFormat
              name="minPrice"
              placeholder="حداقل"
              value={filters.minPrice}
              onChange={(e) => onFilterChange("minPrice", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              thousandSeparator="/"
              type="text"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              حداکثر قیمت
            </label>
            <NumericFormat
              name="maxPrice"
              placeholder="حداکثر"
              value={filters.maxPrice}
              onChange={(e) => onFilterChange("maxPrice", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              thousandSeparator="/"
              type="text"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            وزن (گرم)
          </label>
          <input
            name="weight"
            placeholder="وزن"
            value={filters.weight}
            onChange={(e) => onFilterChange("weight", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            type="number"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            وضعیت موجودی
          </label>
          <select
            name="is_available"
            value={filters.is_available}
            onChange={(e) => onFilterChange("is_available", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">همه وضعیت‌ها</option>
            <option value="true">موجود</option>
            <option value="false">ناموجود</option>
          </select>
        </div>
        <div className="flex gap-2 items-end">
          <label className="block text-sm font-medium text-gray-700 mb-6"></label>

          <button
            onClick={handleExportClick}
            className="bg-[#1CB3AB] hover:bg-[#1CB3ABc1] duration-300 text-white p-2 rounded-md flex items-center gap-2 min-w-36 justify-center mr-4"
          >
            <span>خروجی لیست</span>
            <ExportIcon />
          </button>
          <PrintBtn />
        </div>
      </div>
    </>
  );
};

export default ProductsFilters;
