import {useState} from "react";
import SilverBarList from "./SilverBarList";

const SilverBarPriceList = () => {
    const [activeTab, setActiveTab] = useState<number>(1)
    return (
        // The previous frontend implementation has some serious issues and needs a thorough review. ( for design and responsive )
        <div className="p-6 bg-white lg:col-span-12 col-span-12 rounded-lg shadow-md">
            <div className="flex items-center gap-x-2">
                <h2 className="text-xl font-bold mb-2 shrink-0">لیست قیمت شمش نقره</h2>
                <div className="grid grid-cols-2 justify-center border-b border-gray-200 mb-6 w-full">
                    <button
                        onClick={() => {
                            setActiveTab(1);
                        }}
                        className={`pb-3 px-1 ${activeTab === 1
                            ? "border-b-2 border-blue-600 font-medium text-gray-900"
                            : "text-gray-500 hover:text-gray-700"
                        }`}
                    >
                        مشتری
                    </button>
                    <button
                        onClick={() => {
                            setActiveTab(2);
                        }}
                        className={`pb-3 px-1 ${activeTab === 2
                            ? "border-b-2 border-blue-600 font-medium text-gray-900"
                            : "text-gray-500 hover:text-gray-700"
                        }`}
                    >
                        نماینده
                    </button>
                </div>
            </div>
            <SilverBarList activeItem={activeTab}/>
        </div>)
}

export default SilverBarPriceList