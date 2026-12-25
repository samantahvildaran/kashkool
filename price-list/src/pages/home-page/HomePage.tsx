import { PAGE_TITLE } from "@/constants/PAGE_TITLE";
import { usePageTitle } from "@/hooks/usePageTitle";
import PriceListItem from "./components/PriceListItem";
import SimorghTicker from "./components/SimorghTicker";

const HomePage = () => {
  usePageTitle(PAGE_TITLE.HOME_PAGE);

  return (
    <main className="flex flex-col min-h-[calc(100vh-100px)] relative">
      <div className="mt-8 max-md:mt-4 w-full pb-20 flex items-center justify-center flex-grow">
          <div className="grid grid-cols-24 max-md:grid-cols-12 gap-x-6 max-md:gap-y-3">
            <PriceListItem itemTitle="سکه پارسیان شاپرک" />
            <PriceListItem itemTitle="سکه بانکی" />
          </div>
      </div>

      <div className="w-full fixed bottom-6 left-0 right-0 z-50 pointer-events-none">
        <div className="pointer-events-auto">
          <SimorghTicker />
        </div>
      </div>
    </main>
  );
};

export default HomePage;
