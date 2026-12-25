/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { NumericFormat } from "react-number-format";
import Select from "react-select";
import useDebounce from "../../hooks/useDebounce";

interface WagesFiltersProps {
  categories: any[];
  onFilterChange: (filters: {
    category_id?: string;
    min_price?: string;
    max_price?: string;
  }) => void;
}

const WagesFilters = ({ categories, onFilterChange }: WagesFiltersProps) => {
  const [selectedCategory, setSelectedCategory] = useState<any>(null);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const debouncedMinPrice = useDebounce(minPrice, 1000);
  const debouncedMaxPrice = useDebounce(maxPrice, 1000);

  const categoryOptions = categories.map((category) => ({
    value: category.id,
    label: category.name,
  }));

  useEffect(() => {
    onFilterChange({
      category_id: selectedCategory?.value,
      min_price: debouncedMinPrice,
      max_price: debouncedMaxPrice,
    });
  }, [selectedCategory, debouncedMinPrice, debouncedMaxPrice]);

  const handleCategoryChange = (selectedOption: any) => {
    setSelectedCategory(selectedOption);
  };

  const handleMinPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMinPrice(e.target.value);
  };

  const handleMaxPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMaxPrice(e.target.value);
  };

  return (
    <div className="bg-white p-4 rounded-lg mb-4">
      <h2 className="text-lg font-semibold mb-4">فیلترها</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            دسته‌بندی
          </label>
          <Select
            options={categoryOptions}
            value={selectedCategory}
            onChange={handleCategoryChange}
            placeholder="انتخاب دسته‌بندی..."
            isClearable
            className="react-select-container"
            classNamePrefix="react-select"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            حداقل قیمت (ریال)
          </label>
          <NumericFormat
            value={minPrice}
            onChange={handleMinPriceChange}
            placeholder="حداقل قیمت"
            thousandSeparator="/"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            حداکثر قیمت (ریال)
          </label>
          <NumericFormat
            value={maxPrice}
            onChange={handleMaxPriceChange}
            placeholder="حداکثر قیمت"
            thousandSeparator="/"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>
    </div>
  );
};

export default WagesFilters;
