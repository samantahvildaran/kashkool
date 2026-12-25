/* eslint-disable @typescript-eslint/no-explicit-any */
import { ExportIcon } from "../ui/icons";
import useExport from "../../hooks/useExport";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Select from "react-select";
import Loading from "../ui/elements/Loading";
import PrintBtn from "../ui/PrintBtn";

interface InventoryFiltersProps {
  filters: {
    product_id: string;
    weight: string;
  };
  onFilterChange: (name: string, value: string) => void;
  onProductChange: (selectedOption: any) => void;
  onProductSearchChange: (searchTerm: string) => void;
  products: any[];
  loadingProducts: boolean;
}

const InventoryFilters = ({
  filters,
  onFilterChange,
  onProductChange,
  onProductSearchChange,
  products,
  loadingProducts,
}: InventoryFiltersProps) => {
  const { handleExport } = useExport();

  const handleExportClick = () => {
    handleExport(API_ENDPOINTS.INVENTORIES, filters, "inventories.xlsx");
  };

  const handleClearProduct = () => {
    onProductChange(null);
  };

  return (
    <div className="flex justify-between items-center flex-wrap md:flex-nowrap">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 w-full">
        <div className="relative">
          <Select
            options={products}
            isLoading={loadingProducts}
            onInputChange={onProductSearchChange}
            onChange={onProductChange}
            value={products.find((p) => p.value === filters.product_id) || null}
            getOptionLabel={(option) => option.label}
            getOptionValue={(option) => option.value}
            placeholder="جستجوی محصول..."
            className="text-right"
            noOptionsMessage={() =>
              loadingProducts ? <Loading /> : "محصولی یافت نشد"
            }
            loadingMessage={() => <Loading />}
            isClearable={true}
          />
          {filters.product_id && (
            <button
              onClick={handleClearProduct}
              className="absolute left-8 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              title="حذف فیلتر"
            ></button>
          )}
        </div>
        <div>
          <input
            name="weight"
            placeholder="وزن محصول"
            value={filters.weight}
            onChange={(e) => onFilterChange("weight", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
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

export default InventoryFilters;
