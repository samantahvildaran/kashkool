import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { OrderItem } from "../../utils/types/common.types";

interface TodaySalesCardProps {
  salesData: OrderItem[] | undefined;
}

const TodaySalesCard = ({ salesData }: TodaySalesCardProps) => {
  return (
    <div className="bg-white rounded-lg shadow-md lg:col-span-6 col-span-12">
      <div className="mb-6 p-6 pb-0">
        <h2 className="text-xl font-bold text-gray-800 dashboard-head">
          فروش امروز
        </h2>
        {/* <p className=" text-gray-400 mt-1">کل فروش: 70,100 ریال</p> */}
      </div>

      <div className="space-y-4 mt-8 p-6 pt-0">
        <div className="h-64 sm:h-80 w-full">
          {salesData && salesData.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart
                data={salesData}
                margin={{
                  top: 20,
                  right: 30,
                  left: 20,
                  bottom: 5,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="qty" name="تعداد فروش" fill="#E5B46A" />
              </BarChart>
            </ResponsiveContainer>
            // <ResponsiveContainer width="100%" height="100%">
            //   <AreaChart
            //     data={salesData}
            //     margin={{
            //       top: 10,
            //       right: 30,
            //       left: 0,
            //       bottom: 0,
            //     }}
            //   >
            //     <CartesianGrid strokeDasharray="3 3" />
            //     <XAxis dataKey="name" name="نام محصول" />
            //     <YAxis dataKey="qty" name="تعداد فروش" />
            //     <Tooltip />
            //     <Area
            //       type="monotone"
            //       dataKey="qty"
            //       name="تعداد فروش"
            //       stroke="#47ce7bff"
            //       fill="#47ce7bff"
            //     />
            //   </AreaChart>
            // </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-center py-10">
              داده‌ای برای نمایش فروش امروز وجود ندارد.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default TodaySalesCard;
