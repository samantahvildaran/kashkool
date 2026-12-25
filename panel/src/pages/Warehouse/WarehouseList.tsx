import { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Pagination from "../../components/shared/Pagination";
import { useSearchParams } from "react-router";
import { WarehouseStockItem } from "../../services/dto/warehouse.dto";
import WarehouseFilters from "../../components/warehouse/WarehouseFilters";
import WarehouseTable from "../../components/warehouse/WarehouseTable";
import DateObject from "react-date-object";

function WarehouseList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const { paginatedData, isLoading, callApi } = useApi<WarehouseStockItem>();
  const [initialLoad, setInitialLoad] = useState(true);

  const [filters, setFilters] = useState({
    product_name: "",
    created_at_from: "",
    created_at_to: "",
    quantity_from: "",
    quantity_to: "",
    created_at_from_display: null as DateObject | null,
    created_at_to_display: null as DateObject | null,
  });

  const fetchWarehouseStock = async (
    page: number = 1,
    filtersToUse = filters
  ) => {
    let url = `${API_ENDPOINTS.WAREHOUSE}?paginate=15&page=${page}&sort_by=created_at&sort=desc&with=product`;

    if (filtersToUse.product_name) url += `&product_name=${filtersToUse.product_name}`;
    if (filtersToUse.created_at_from) url += `&created_at_from=${filtersToUse.created_at_from}`;
    if (filtersToUse.created_at_to) url += `&created_at_to=${filtersToUse.created_at_to}`;
    if (filtersToUse.quantity_from) url += `&quantity_from=${filtersToUse.quantity_from}`;
    if (filtersToUse.quantity_to) url += `&quantity_to=${filtersToUse.quantity_to}`;

    await callApi("get", url, undefined, true);
    setSearchParams({ page: page.toString() });
  };

  useEffect(() => {
    if (initialLoad) {
      setCurrentPage(1);
      fetchWarehouseStock(1);
      setInitialLoad(false);
    }
  }, []);

  useEffect(() => {
    if (!initialLoad) {
      fetchWarehouseStock(currentPage);
    }
  }, [currentPage]);

  const handlePageChange = async (page: number) => {
    setCurrentPage(page);
  };

  const handleFilterChange = (name: string, value: any) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleResetFilters = () => {
    const resetValues = {
      product_name: "",
      created_at_from: "",
      created_at_to: "",
      quantity_from: "",
      quantity_to: "",
      created_at_from_display: null,
      created_at_to_display: null,
    };
    setFilters(resetValues);
    setCurrentPage(1);
    fetchWarehouseStock(1, resetValues);
  };

  const handleApplyFilters = (newFilters: typeof filters) => {
    setFilters(newFilters);
    setCurrentPage(1);
    fetchWarehouseStock(1, newFilters);
  };


  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold mb-2">لیست گاوصندوق عمده</h1>
          <p className="text-gray-500">مشاهده و ویرایش تمام موجودی‌های گاوصندوق عمده</p>
        </div>
      </div>

      <WarehouseFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onResetFilters={handleResetFilters}
        onApplyFilters={handleApplyFilters}
      />

      <WarehouseTable
        warehouseItems={paginatedData?.data || []}
        isLoading={isLoading}
      />

      {paginatedData && (
        <div className="mt-6">
          <Pagination
            currentPage={paginatedData.current_page}
            lastPage={paginatedData.last_page}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </Layout>
  );
}

export default WarehouseList;
