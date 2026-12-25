import {
  Bar, // Changed from Area
  BarChart, // Changed from AreaChart
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FetchInventoryStock } from "../../utils/types/common.types";

interface SafeInventoryProps {
  items: FetchInventoryStock[] | undefined;
}

const SafeInventory = ({ items }: SafeInventoryProps) => {
  return (
    <div className="bg-white col-span-12 lg:col-span-6 rounded-lg shadow-md p-4">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800 dashboard-head text-right">
          موجودی گاو صندوق
        </h2>
        <p className="text-gray-500 mt-2 text-sm text-right">
          آخرین موجودی تا این لحظه
        </p>
      </div>

      <div className="h-64 sm:h-80 w-full">
        {items && items.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              width={500}
              height={300}
              data={items}
              margin={{
                top: 5,
                right: 30,
                left: 20,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" name="نام محصول" />
              <YAxis dataKey="qty" name="تعداد" />
              <Tooltip />
              <Bar
                dataKey="qty"
                name="موجودی"
                fill="#E5B46A"
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500 text-cmenter py-10">
            داده‌ای برای نمایش موجودی وجود ندارد.
          </p>
        )}
      </div>
    </div>
  );
};

export default SafeInventory;
