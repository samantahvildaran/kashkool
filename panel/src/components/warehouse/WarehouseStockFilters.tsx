interface WarehouseStockFiltersProps {
  filters: {
    product_name: string;
  };
  onFilterChange: (name: string, value: string) => void;
}

const WarehouseStockFilters = ({
  filters,
  onFilterChange,
}: WarehouseStockFiltersProps) => {
  return (
    <div className="bg-white p-4 rounded-lg shadow-md mb-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">جستجو و فیلتر</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
      </div>
    </div>
  );
};

export default WarehouseStockFilters;