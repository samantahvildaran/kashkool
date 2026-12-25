import useExport from "../../hooks/useExport";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { ExportIcon } from "../ui/icons";
import PrintBtn from "../ui/PrintBtn";

interface RepresentativeFiltersProps {
  filters: {
    full_name: string;
    mobile: string;
    address: string;
    is_activated: string;
    username: string;
  };
  onFilterChange: (name: string, value: string) => void;
}

const RepresentativeFilters = ({
  filters,
  onFilterChange,
}: RepresentativeFiltersProps) => {
  const { handleExport } = useExport();
  const handleExportClick = () => {
    handleExport(API_ENDPOINTS.REPRESENTATIVE, filters, "representative.xlsx");
  };
  return (
    <div className="flex justify-between items-center flex-wrap md:flex-nowrap">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 w-full">
        <div>
          <input
            name="full_name"
            placeholder="نام فروشنده"
            value={filters.full_name}
            onChange={(e) => onFilterChange("full_name", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        {/* <div>
          <input
            name="username"
            placeholder="نام کاربری"
            value={filters.username}
            onChange={(e) => onFilterChange("username", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div> */}
        <div>
          <input
            name="mobile"
            placeholder="شماره همراه"
            value={filters.mobile}
            onChange={(e) => onFilterChange("mobile", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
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
      </div>

      <button
        onClick={handleExportClick}
        className="ml-2 bg-[#1CB3AB] hover:bg-[#1CB3ABc1] duration-300 text-white p-2 rounded-md flex items-center gap-2 min-w-36 justify-center mr-4"
      >
        <span>خروجی لیست</span>
        <ExportIcon />
      </button>
      <PrintBtn />
    </div>
  );
};

export default RepresentativeFilters;
