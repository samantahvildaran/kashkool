import type { DataLoadingErrorProp } from "@/types/component-props.types";
import { HiMiniExclamationTriangle } from "react-icons/hi2";

const DataLoadingError = ({ errorMessage, refetchFunc }: DataLoadingErrorProp) => {
    return (
        <div className="h-125 max-md:h-88 flex items-center justify-center font-titr text-white">
            <div className="max-w-100 max-md:max-w-60 w-full px-4 py-5 max-md:px-2 max-md:py-3 flex flex-col items-center gap-y-4 max-md:gap-y-2 bg-black rounded-xl max-md:rounded-lg">
                {/* Warning Icon */}
                <div className="-mt-15 max-md:-mt-10 size-25 flex items-center justify-center max-md:size-15 rounded-full bg-black">
                    <HiMiniExclamationTriangle className="size-70/100 text-red-500" />
                </div>
                {/* Warning Text */}
                <span className="h-7 max-md:h-4 text-lg max-md:text-xs line-clamp-1">{errorMessage}</span>
                {/* Refetch Data Button */}
                <button onClick={refetchFunc} className="text-base max-md:text-xs h-10 max-md:h-6 bg-red-500 w-full rounded-lg max-md:rounded-md transition-opacity hover:opacity-80 cursor-pointer">تلاش دوباره</button>
            </div>
        </div>
    )
}

export default DataLoadingError