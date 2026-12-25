import { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Pagination from "../../components/shared/Pagination";
import { useSearchParams } from "react-router";
import { WarehouseCurrentStock } from "../../services/dto/warehouse.dto";
import WarehouseStockFilters from "../../components/warehouse/WarehouseStockFilters";
import WarehouseStockTable from "../../components/warehouse/WarehouseStockTable";
import useDebounce from "../../hooks/useDebounce";

function WarehouseStock() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const { paginatedData, isLoading, callApi } = useApi<WarehouseCurrentStock>();
  const [initialLoad, setInitialLoad] = useState(true);

  const [filters, setFilters] = useState({
    product_name: "",
  });

  const debouncedProductName = useDebounce(filters.product_name, 1000);

  const fetchWarehouseStock = async (page: number = 1) => {
    let url = `${API_ENDPOINTS.WAREHOUSE_STOCK}?paginate=15&page=${page}&with=product`;

    if (debouncedProductName) url += `&product_name=${debouncedProductName}`;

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

  useEffect(() => {
    if (!initialLoad) {
      setCurrentPage(1);
      fetchWarehouseStock(1);
    }
  }, [debouncedProductName]);

  const handlePageChange = async (page: number) => {
    setCurrentPage(page);
  };

  const handleFilterChange = (name: string, value: string) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold mb-2">موجودی فعلی گاوصندوق عمده</h1>
          <p className="text-gray-500">مشاهده موجودی فعلی تمام محصولات</p>
        </div>
      </div>

      <WarehouseStockFilters
        filters={filters}
        onFilterChange={handleFilterChange}
      />

      <WarehouseStockTable
      // @ts-ignore
        stockItems={paginatedData?.data || []}
        isLoading={isLoading}
        fetchInventory={fetchWarehouseStock}
        currentPage={currentPage}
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

export default WarehouseStock;
