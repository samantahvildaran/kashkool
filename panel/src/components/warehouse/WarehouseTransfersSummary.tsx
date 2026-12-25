import { WarehouseTransferSummary } from "../../services/dto/warehouse.dto";
import StatCard from "../../components/ui/elements/StatCard";
import StatsContainer from "../../components/ui/elements/StatsContainer";
import { ArrowDownIcon, ArrowUpIcon } from "@heroicons/react/24/outline";

interface WarehouseTransfersSummaryProps {
  summary: WarehouseTransferSummary[];
}

const WarehouseTransfersSummary = ({
  summary,
}: WarehouseTransfersSummaryProps) => {
  const calculateTotals = () => {
    return summary.reduce(
      (acc, item) => {
        acc.totalToInventory += parseInt(item.total_to_inventory);
        acc.totalToWarehouse += parseInt(item.total_to_warehouse);
        acc.totalTransfers += item.total_transfers;
        return acc;
      },
      { totalToInventory: 0, totalToWarehouse: 0, totalTransfers: 0 }
    );
  };

  const totals = calculateTotals();

  return (
    <div className="mb-6">
      <h3 className="text-lg font-semibold mb-4">خلاصه انتقالات</h3>
      <StatsContainer cols={4}>
        <StatCard
          value={totals.totalTransfers}
          title="کل انتقالات"
          icon={<ArrowUpIcon className="h-6 w-6 text-white" />}
          showBorder={true}
        />
        <StatCard
          value={totals.totalToInventory}
          title="انتقال به خرده"
          icon={<ArrowDownIcon className="h-6 w-6 text-white" />}
          showBorder={true}
        />
        <StatCard
          value={totals.totalToWarehouse}
          title="انتقال به عمده"
          icon={<ArrowUpIcon className="h-6 w-6 text-white" />}
          showBorder={true}
        />
        <StatCard
          value={summary.length}
          title="تعداد محصولات"
          icon={<svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4-8-4m16 0v10l-8 4-8-4V7" /></svg>}
          showBorder={false}
        />
      </StatsContainer>
    </div>
  );
};

export default WarehouseTransfersSummary;