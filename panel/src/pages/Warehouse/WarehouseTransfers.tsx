import { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Pagination from "../../components/shared/Pagination";
import { useSearchParams } from "react-router";
import { WarehouseTransfer, WarehouseTransferSummary } from "../../services/dto/warehouse.dto";
import WarehouseTransfersFilters from "../../components/warehouse/WarehouseTransfersFilters";
import WarehouseTransfersTable from "../../components/warehouse/WarehouseTransfersTable";
import WarehouseTransfersSummary from "../../components/warehouse/WarehouseTransfersSummary";
import useDebounce from "../../hooks/useDebounce";

function WarehouseTransfers() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const { paginatedData, isLoading, callApi } = useApi<WarehouseTransfer>();
  const [initialLoad, setInitialLoad] = useState(true);
  const [summary, setSummary] = useState<WarehouseTransferSummary[]>([]);

  const [filters, setFilters] = useState({
    product_name: "",
    user_id: "",
    direction: "",
    transfer_date_from: "",
    transfer_date_to: "",
    include_summary: true,
  });

  const debouncedProductName = useDebounce(filters.product_name, 1000);
  const debouncedUserId = useDebounce(filters.user_id, 1000);

  const fetchTransfers = async (page: number = 1) => {
    let url = `${API_ENDPOINTS.WAREHOUSE_TRANSFERS}?paginate=15&page=${page}`;

    if (debouncedProductName) url += `&product_name=${debouncedProductName}`;
    if (debouncedUserId) url += `&user_id=${debouncedUserId}`;
    if (filters.direction) url += `&direction=${filters.direction}`;
    if (filters.transfer_date_from) url += `&transfer_date_from=${filters.transfer_date_from}`;
    if (filters.transfer_date_to) url += `&transfer_date_to=${filters.transfer_date_to}`;
    if (filters.include_summary) url += `&include_summary=true`;

    const response = await callApi("get", url, undefined, true);
    
    if (response?.extra_field?.summary) {
      setSummary(response.extra_field.summary);
    }
    
    setSearchParams({ page: page.toString() });
  };

  useEffect(() => {
    if (initialLoad) {
      setCurrentPage(1);
      fetchTransfers(1);
      setInitialLoad(false);
    }
  }, []);

  useEffect(() => {
    if (!initialLoad) {
      fetchTransfers(currentPage);
    }
  }, [currentPage]);

  useEffect(() => {
    if (!initialLoad) {
      setCurrentPage(1);
      fetchTransfers(1);
    }
  }, [
    debouncedProductName,
    debouncedUserId,
    filters.direction,
    filters.transfer_date_from,
    filters.transfer_date_to,
    filters.include_summary,
  ]);

  const handlePageChange = async (page: number) => {
    setCurrentPage(page);
  };

  const handleFilterChange = (name: string, value: string | boolean) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold mb-2">لیست انتقالات</h1>
          <p className="text-gray-500">گزارش انتقالات انجام شده بین گاوصندوق عمده و خرده</p>
        </div>
      </div>

      {filters.include_summary && summary.length > 0 && (
        <WarehouseTransfersSummary summary={summary} />
      )}
      {/* @ts-ignore */}
      <WarehouseTransfersFilters filters={filters} onFilterChange={handleFilterChange} />


      <WarehouseTransfersTable
        transfers={paginatedData?.data || []}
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

export default WarehouseTransfers;