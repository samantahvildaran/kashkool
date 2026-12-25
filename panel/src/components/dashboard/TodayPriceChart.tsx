import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { HourlyPrice } from "../../utils/types/common.types";
const formatPrice = (price: number) => {
  return Number(price).toLocaleString().replaceAll(",", "/");
};

const TodayPriceChart = ({ spotList }: { spotList?: HourlyPrice[] }) => {
  const chartData = spotList?.map((item) => ({
    ...item,
    name: item.timestamp,
    price: parseFloat(item.price),
  }));

  let minPrice = 0;
  let maxPrice = 0;

  if (chartData && chartData.length > 0) {
    const prices = chartData.map((item) => item.price);
    minPrice = Math.min(...prices);
    maxPrice = Math.max(...prices);
  }

  const currentPrice =
    spotList && spotList.length > 0
      ? parseFloat(spotList[spotList.length - 1].price)
      : 0;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h6 className="text-gray-500 text-sm font-medium">مظنه امروز</h6>
          <div className="flex items-center gap-1 mt-1">
            <span className="text-xl font-bold">
              {formatPrice(currentPrice || 0)}
            </span>
            <span className="text-gray-400 text-sm">ریال</span>
          </div>
        </div>
      </div>

      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E5E7EB"
            />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6B7280" }}
              fontSize={13}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6B7280" }}
              tickFormatter={(value) => formatPrice(value)}
              fontSize={13}
              domain={[minPrice, maxPrice]}
            />
            <Tooltip
              formatter={(value) => [formatPrice(Number(value)), "قیمت"]}
              labelFormatter={(label) => `ساعت ${label}`}
              contentStyle={{
                borderRadius: "8px",
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                border: "none",
              }}
            />
            <Area
              type="monotone"
              dataKey="price"
              stroke="#10B981"
              fillOpacity={1}
              fill="url(#colorPrice)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TodayPriceChart;
