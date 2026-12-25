import { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Pagination from "../../components/shared/Pagination";
import { useSearchParams } from "react-router";
import { User } from "../../utils/types/common.types";
import useDebounce from "../../hooks/useDebounce";
import RepresentativeTable from "../../components/representative/RepresentativeTable";
import RepresentativeFilters from "../../components/representative/RepresentativeFilters";
import { toast } from "react-toastify";

function Representative() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const { paginatedData, isLoading, callApi } = useApi<User>();
  const [initialLoad, setInitialLoad] = useState(true);

  const [filters, setFilters] = useState({
    full_name: "",
    username: "",
    mobile: "",
    address: "",
    is_activated: "",
  });

  const debouncedFullName = useDebounce(filters.full_name, 1000);
  const debouncedUsername = useDebounce(filters.username, 1000);
  const debouncedMobile = useDebounce(filters.mobile, 1000);
  const debouncedAddress = useDebounce(filters.address, 1000);

  const fetchUsers = async (page: number = 1) => {
    let url = `${API_ENDPOINTS.REPRESENTATIVE}?paginate=15&page=${page}`;

    if (debouncedFullName) url += `&full_name=${debouncedFullName}`;
    if (debouncedUsername) url += `&username=${debouncedUsername}`;
    if (debouncedMobile) url += `&mobile=${debouncedMobile}`;
    if (debouncedAddress) url += `&address=${debouncedAddress}`;
    if (filters.is_activated) url += `&is_activated=${filters.is_activated}`;

    await callApi("get", url, undefined, true);
    setSearchParams({ page: page.toString() });
  };

  useEffect(() => {
    if (initialLoad) {
      setCurrentPage(1);
      fetchUsers(1);
      setInitialLoad(false);
    }
  }, [filters]);

  useEffect(() => {
    if (!initialLoad) {
      fetchUsers(currentPage);
    }
  }, [currentPage]);

  useEffect(() => {
    if (!initialLoad) {
      setCurrentPage(1);
      fetchUsers(1);
    }
  }, [debouncedFullName, debouncedUsername, debouncedMobile, debouncedAddress]);

  useEffect(() => {
    if (!initialLoad) {
      setCurrentPage(1);
      fetchUsers(1);
    }
  }, [filters.is_activated]);

  const handlePageChange = async (page: number) => {
    setCurrentPage(page);
  };

  const handleFilterChange = (name: string, value: string) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleDeleteUser = async (userId: number) => {
    await callApi(
      "delete",
      `${API_ENDPOINTS.REPRESENTATIVE}?customer_id=${userId}`
    );
    await fetchUsers(currentPage);
    toast.success("نماینده با موفقیت حذف شد.");
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">لیست نمایندگان</h1>
      <p className="text-gray-500 mb-6">مدیریت نمایندگان فروشگاه</p>
      <div className="bg-white p-4 rounded-lg shadow-md">
        <RepresentativeFilters
          filters={filters}
          onFilterChange={handleFilterChange}
        />

        <RepresentativeTable
          onDeleteUser={handleDeleteUser}
          sellers={paginatedData?.data || []}
          isLoading={isLoading}
        />
      </div>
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

export default Representative;
