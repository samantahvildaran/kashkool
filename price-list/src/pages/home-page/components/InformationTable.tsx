import { HiArrowSmallDown } from "react-icons/hi2";

const InformationTable = () => {
  return (
    <div className="h-14 max-md:h-10 bg-black rounded-xl max-md:rounded-lg flex items-center justify-between px-4 max-md:px-2 text-white font-titr">
      <span className="text-xl max-md:text-base">نام کالا</span>

      <div className="flex items-center gap-x-3 max-md:gap-x-1.5">
        <div className="flex items-center gap-x-1">
          <HiArrowSmallDown className="size-5 max-md:size-4 text-red-500" />
          <span className="text-xl max-md:text-base">خرید</span>
        </div>

        <span className="block h-3 w-px bg-gray-600/40"></span>

        <div className="flex items-center gap-x-1">
          <HiArrowSmallDown className="size-5 max-md:size-4 text-green-500 rotate-180" />
          <span className="text-xl max-md:text-base">فروش</span>
        </div>
      </div>
    </div>
  );
};

export default InformationTable;
