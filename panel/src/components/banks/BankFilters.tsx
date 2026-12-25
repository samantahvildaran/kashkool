import { ExportIcon } from "../ui/icons";
import useExport from "../../hooks/useExport";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import PrintBtn from "../ui/PrintBtn";

interface BankFiltersProps {
  filters: {
    customer_name: string;
    customer_mobile: string;
  };
  onFilterChange: (name: string, value: string) => void;
  type?: string;
}

const BankFilters = ({ filters, onFilterChange, type }: BankFiltersProps) => {
  const { handleExport } = useExport();

  const handleExportClick = () => {
    if (type == "today") {
      handleExport(
        `${API_ENDPOINTS.TODAY_BANK}?created_at_today=true`,
        filters,
        "today-bank.xlsx"
      );
    } else {
      handleExport(API_ENDPOINTS.FILTER_BANK, filters, "filter-bank.xlsx");
    }
  };

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">جستجو و فیلتر</h2>
        <div className="flex gap-3">
          <button
            onClick={handleExportClick}
            className="flex items-center gap-2 px-4 py-2 bg-[#1CB3AB] hover:bg-[#1CB3ABc1] duration-300 text-white rounded-md transition-colors"
          >
            خروجی لیست
            <ExportIcon />
          </button>
          <PrintBtn />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            نام مشتری
          </label>
          <input
            name="customer_name"
            placeholder="جستجو بر اساس نام"
            value={filters.customer_name}
            onChange={(e) => onFilterChange("customer_name", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            شماره همراه
          </label>
          <input
            name="customer_mobile"
            placeholder="جستجو بر اساس شماره همراه"
            value={filters.customer_mobile}
            onChange={(e) => onFilterChange("customer_mobile", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>
    </>
  );
};

export default BankFilters;
