/* eslint-disable @typescript-eslint/no-explicit-any */
import { useRef } from "react";
import TodayPricesTable from "./TodayPricesTable";
import Loading from "../ui/elements/Loading";
import { useDashboardDataQuery } from "../../services/query/dashboardData";

interface PriceTableWithPaginationProps {
  title: string;
  fieldName: string;
  refreshKey?: number;
}

function PriceTableWithPagination({
  title,
  fieldName,
}: PriceTableWithPaginationProps) {
  const lastItemRef = useRef<HTMLTableRowElement>(null);
  const { data: items, isLoading } = useDashboardDataQuery();
  if (isLoading) {
    return (
      <div className="bg-white p-4 rounded-lg flex items-center justify-center h-48">
        <Loading />
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-[5px] overflow-hidden">
      <TodayPricesTable title={title} data={items?.[fieldName]} lastItemRef={lastItemRef} />
    </div>
  );
}

export default PriceTableWithPagination;
