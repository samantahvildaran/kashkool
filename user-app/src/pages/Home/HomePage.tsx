import MainLayout from "../../components/MainLayout";
import HomeInventory from "../../components/home/HomeInventory";
import Investment from "../../components/home/Investment";
import ProductList from "../../components/home/ProductList";
import Sliders from "../../components/home/Sliders";
import SpecialProductList from "../../components/home/SpecialProductList";
import useSettings from "../../hooks/useSettings";
import SellProductList from "../../components/home/SellProduct";
import SpotPriceHeader from "../../components/home/SpotPriceHeader";
import { useAboutUsQuery } from "../../services/query/authQuery";

function HomePage() {
  const { settings } = useSettings();
  const { data: aboutData } = useAboutUsQuery();
  return (
    <MainLayout icon={<div></div>} title=" " link={settings?.logo_link}>
      <div className="p-4 space-y-6 container mx-auto">
        <HomeInventory />
        <SpotPriceHeader />
        <Sliders />
        <ProductList aboutData={aboutData} />
        <SpecialProductList aboutData={aboutData} />
        <SellProductList aboutData={aboutData} />
        <div className="flex items-center max-md:flex-col gap-2">
          <Investment />
          <Investment type="silver" />
        </div>
      </div>
    </MainLayout>
  );
}

export default HomePage;
