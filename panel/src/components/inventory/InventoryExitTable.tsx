/* eslint-disable @typescript-eslint/no-explicit-any */

import { Link } from "react-router";
import { Inventory } from "../../utils/types/common.types";
import Loading from "../ui/elements/Loading";
import formatJalaliDate from "../../utils/formatData";

const InventoryExitTable = ({ inventory, isLoading }: any) => {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loading />
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto hide-scrollbar mt-4">
        <div className="printable-area">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  شماره خروج
                </th>
                {/* <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  محصول
                </th> */}
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  شماره فاکتور
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  تاریخ خروج
                </th>
                {/* <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                تعداد کل
              </th> */}
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  فروشنده
                </th>
                <th className="operations-column px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  عملیات
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {inventory?.map((invItem: Inventory) => (
                <tr key={invItem.id} className="hover:bg-gray-50 w-full">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {invItem.id || "-"}
                  </td>
                  {/* <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {invItem.product?.name || "-"}
                </td> */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {invItem?.invoice_number}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatJalaliDate(invItem.created_at, {
                      includeDate: true,
                    })}
                  </td>
                  {/* <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {invItem?.quantity}
                </td> */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {invItem?.user?.full_name}
                  </td>
                  <td className="operations-column px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <Link
                      className="bg-[#a27a25] text-white px-6 py-2 rounded-lg"
                      to={`/inventories/${invItem.id}`}
                    >
                      جزئیات
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default InventoryExitTable;
