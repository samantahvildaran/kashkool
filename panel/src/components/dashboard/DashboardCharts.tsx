import { useState } from "react";
import { useDashboardChartQuery } from "../../services/query/dashboardChart";
import { DASHBOARD_CHART_NAME } from "../../utils/constants";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const DashboardCharts = () => {
  const [activeTab, setActiveTab] = useState<DASHBOARD_CHART_NAME>(
    DASHBOARD_CHART_NAME.MELTED_BUY
  );

  const { data: dashboardChartData, isLoading } =
    useDashboardChartQuery(activeTab);

  const tabs = [
    { key: DASHBOARD_CHART_NAME.MELTED_BUY, label: "خرید آبشده" },
    { key: DASHBOARD_CHART_NAME.MELTED_SELL, label: "فروش آبشده" },
    { key: DASHBOARD_CHART_NAME.COIN_AND_BAR_BUY, label: "خرید سکه و شمش" },
    { key: DASHBOARD_CHART_NAME.COIN_AND_BAR_SELL, label: "فروش سکه و شمش" },
  ];

  return (
    <div className="w-full bg-white rounded-lg shadow-md max-h-96 overflow-hidden col-span-4">
      {/* Tabs */}
      <div className="flex items-center justify-between h-11 dashboard-h6-head px-4">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`text-base max-md:text-xs px-2 py-1 rounded-md transition ${
              activeTab === tab.key
                ? "bg-blue-100 text-blue-600 font-semibold"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className="flex items-center justify-center h-80">
        {isLoading ? (
          <p className="text-gray-400">در حال بارگذاری...</p>
        ) : (dashboardChartData as any[])?.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={dashboardChartData || []}
              margin={{ top: 30, right: 60, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="gradientPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#32c85f" stopOpacity={0.9} />
                  <stop offset="95%" stopColor="#32c85f" stopOpacity={0.2} />
                </linearGradient>
              </defs>

              <CartesianGrid stroke="#d1d5db" strokeDasharray="3 3" />
              <XAxis dataKey="timestamp" stroke="#a0a0a0" />
              <YAxis
                dataKey="price"
                stroke="#a0a0a0"
                tickFormatter={(value) => value.toLocaleString().replaceAll(",", "/")}
              />
              <Tooltip
                formatter={(value) => `${value.toLocaleString().replaceAll(",", "/")} ریال`}
              />

              <Area
                type="monotone"
                dataKey="price"
                name="قیمت"
                stroke="#1aa65f"
                strokeWidth={2}
                fill="url(#gradientPrice)"
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-400">اطلاعاتی وجود ندارد</p>
        )}
      </div>
    </div>
  );
};

export default DashboardCharts;
