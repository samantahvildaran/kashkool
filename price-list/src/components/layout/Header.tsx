import { useRealTime } from "@/hooks/useRealTime";

const Header = () => {
    const [timeString, weekday, persianDate] = useRealTime()
    return (
        <header>
            <div className="container">
                <div className="pt-8 max-md:pt-4">
                    <div className="flex justify-center items-center gap-x-6 max-md:gap-x-3">
                        <div className="w-30 h-20 shrink-0">
                            <img src="images/Logo.png" alt="Logo" className="size-full object-cover" />
                        </div>
                        <div className="flex flex-col gap-y-3">
                            <span className="font-titr text-2xl max-md:text-sm">نرخ خرید و فروش شمش و سکه ( ریال )</span>
                            <div className="flex items-center font-titr text-lg max-md:text-xs divide-x divide-gray-800/40 space-x-2">
                                <span className="pl-2">{weekday}</span>
                                <span className="pl-2">{timeString}</span>
                                <span>{persianDate}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
