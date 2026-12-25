/* eslint-disable @typescript-eslint/no-explicit-any */
import formatJalaliDate from "../../utils/formatData";
import { Inventory } from "../../utils/types/common.types";
import Loading from "../ui/elements/Loading";
import { NotFountIcon } from "../ui/icons";

const InventoryEntryTable = ({ inventory, isLoading, isExit }: any) => {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loading />
      </div>
    );
  }
  const totalQuantity = inventory?.reduce(
    (sum: number, item: Inventory) => sum + (item.quantity || 0),
    0
  );
  return (
    <>
      <div className="overflow-x-auto hide-scrollbar mt-4">
        <div className="printable-area">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {isExit ? "شماره خروج" : "شماره ورود"}
                </th>
                {isExit ? (
                  ""
                ) : (
                  <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    محصول
                  </th>
                )}
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {isExit ? "تاریخ خروج" : "تاریخ ورود"}
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  تعداد کل
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  فروشنده
                </th>
                {/* <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                عملیات
              </th> */}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {inventory?.length !== 0 ? (
                inventory?.map((invItem: Inventory) => (
                  <tr key={invItem.id} className="hover:bg-gray-50 w-full">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {invItem.id || "-"}
                    </td>
                    {isExit ? (
                      ""
                    ) : (
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {invItem.product?.name || "-"}
                      </td>
                    )}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatJalaliDate(invItem.created_at, {
                        includeDate: true,
                      })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {invItem?.quantity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {invItem?.user?.full_name}
                    </td>
                    {/* <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <Link
                    className="bg-[#a27a25] text-white px-6 py-2 rounded-lg"
                    to={`/inventories/${invItem.id}`}
                  >
                    جزئیات
                  </Link>
                </td> */}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <NotFountIcon />
                      <span className="text-lg font-medium">
                        کالایی در بازه تاریخی که وارد کرده اید یافت نشد
                      </span>
                    </div>
                  </td>
                </tr>
              )}
              {inventory?.length !== 0 ? (
                <tr className="hover:bg-gray-50 w-full border-t">
                  <td className="px-6 py-4 pt-5"></td>
                  {isExit ? "" : <td className="px-6 py-4 pt-5"></td>}
                  <td className="px-6 py-4 pt-5"></td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 pt-5">
                    جمع کل : {totalQuantity || 0}
                  </td>
                  <td className="px-6 py-4 pt-5"></td>
                </tr>
              ) : (
                ""
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default InventoryEntryTable;
