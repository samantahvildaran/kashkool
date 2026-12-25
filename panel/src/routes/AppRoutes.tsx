// @ts-nocheck
import { Routes, Route } from "react-router";
import { lazy } from "react";

const PrivateRoute = lazy(() => import("./PrivateRoute"));
const Dashboard = lazy(() => import("../pages/Dashboard/Dashboard"));
const LoginPage = lazy(() => import("../pages/Login/LoginPage"));
const WagesList = lazy(() => import("../pages/Wages/WagesList"));
const CreateProduct = lazy(() => import("../pages/Products/CreateProduct"));
const TodayOrders = lazy(() => import("../pages/Orders/TodayOrders"));
const WeeklyOrders = lazy(() => import("../pages/Orders/WeeklyOrders"));
const CustomerOrders = lazy(() => import("../pages/Orders/CustomerOrders"));
const Reports = lazy(() => import("../pages/Orders/Reports"));
const CreateCustomer = lazy(() => import("../pages/Customers/CreateCustomer"));
const CustomersList = lazy(() => import("../pages/Customers/CustomersList"));
const CreateDiscount = lazy(() => import("../pages/Discounts/CreateDiscount"));
const DiscountsList = lazy(() => import("../pages/Discounts/DiscountsList"));
const CreateSeller = lazy(() => import("../pages/Sellers/CreateSeller"));
const SellersList = lazy(() => import("../pages/Sellers/SellersList"));
const CreateRole = lazy(() => import("../pages/Roles/CreateRole"));
const RolesList = lazy(() => import("../pages/Roles/RolesList"));
const CreateCampaign = lazy(
  () => import("../pages/CustomerClub/CreateCampaign")
);
const CampaignsList = lazy(() => import("../pages/CustomerClub/CampaignsList"));
const ClubCustomersList = lazy(
  () => import("../pages/CustomerClub/ClubCustomersList")
);
const SendMessage = lazy(() => import("../pages/CustomerClub/SendMessage"));
const SmsSystem = lazy(() => import("../pages/CustomerClub/SmsSystem"));
const GeneralSettings = lazy(() => import("../pages/Settings/GeneralSettings"));
const InvoiceSettings = lazy(() => import("../pages/Settings/InvoiceSettings"));
const PriceSettings = lazy(() => import("../pages/Settings/PriceSettings"));
const ProductsList = lazy(() => import("../pages/Products/ProductsList"));
const CategoryList = lazy(() => import("../pages/Category/CategoryList"));
const EditCustomer = lazy(() => import("../pages/Customers/EditCustomer"));
const EditProduct = lazy(() => import("../pages/Products/EditProduct"));
const EditSeller = lazy(() => import("../pages/Sellers/EditSeller"));
const OrderDetails = lazy(() => import("../pages/Orders/OrderDetails"));
const ForgetPasswordPage = lazy(
  () => import("../pages/ForgetPassword/ForgetPasswordPage")
);
const VerifyCodePage = lazy(() => import("../pages/VerifyCode/VerifyCode"));
const PermissionManagement = lazy(
  () => import("../pages/Roles/CreatePermission")
);
const SellStore = lazy(() => import("../pages/Store/SellStore"));
const BuyStore = lazy(() => import("../pages/Store/BuyStore"));
const SellBackStore = lazy(() => import("../pages/Store/SellBackStore"));
const EditDiscount = lazy(() => import("../pages/Discounts/EditDiscount"));
const InventoryList = lazy(() => import("../pages/Inventories/InventoryList"));

const InventoryEntryList = lazy(
  () => import("../pages/Inventories/InventoryEntryList")
);
const InventoryExitList = lazy(
  () => import("../pages/Inventories/InventoryExitList")
);
const InventoryDetails = lazy(
  () => import("../pages/Inventories/InventoryDetails")
);
const InventoryTransferToWarehouse = lazy(
  () => import("../pages/Inventories/InventoryTransferToWarehouse")
);

const SliderList = lazy(() => import("../pages/Sliders/Sliders"));
const MeltedOrders = lazy(() => import("../pages/Orders/MeltedOrders"));
const TodayBanks = lazy(() => import("../pages/Banks/TodayBanks"));
const FilterBanks = lazy(() => import("../pages/Banks/FilterBanks"));
const RepresentativeOrders = lazy(
  () => import("../pages/Orders/RepresentativeOrders")
);
const ReportRepresentativeOrders = lazy(
  () => import("../pages/Orders/ReportRepresentativeOrders")
);
const Representative = lazy(
  () => import("../pages/Representative/Representative")
);
const CreateRepresentative = lazy(
  () => import("../pages/Representative/CreateRepresentative")
);
const EditRepresentative = lazy(
  () => import("../pages/Representative/EditRepresentative")
);
const MeltedBalancedOrders = lazy(
  () => import("../pages/Orders/MeltedBalancedOrders")
);
const AccessDeniedPage = lazy(
  () => import("../pages/AccessDenied/AccessDeniedPage")
);
const NotFoundPage = lazy(() => import("../pages/NotFound/NotFound"));
const WagesListRepresentative = lazy(
  () => import("../pages/Wages/WagesListRepresentative")
);
const CreateEmamiProduct = lazy(
  () => import("../pages/Products/CreateEmamiProduct")
);
const EmamiCoinOrders = lazy(() => import("../pages/Orders/EmamiCoinOrders"));

const WarehouseList = lazy(() => import("../pages/Warehouse/WarehouseList"));
const WarehouseStock = lazy(() => import("../pages/Warehouse/WarehouseStock"));
const WarehouseIncreaseStock = lazy(
  () => import("../pages/Warehouse/WarehouseIncreaseStock")
);
const WarehouseTransferToInventory = lazy(
  () => import("../pages/Warehouse/WarehouseTransferToInventory")
);
const WarehouseTransfers = lazy(
  () => import("../pages/Warehouse/WarehouseTransfers")
);

import EditEmamiProduct from "../pages/Products/EditEmamiProduct";
import GoldTransferList from "../pages/GoldTransfer/GoldTransferList";
import CreateGoldTransfer from "../pages/GoldTransfer/CreateGoldTransfer";
import GoldTransferDetails from "../pages/GoldTransfer/GoldTransferDetails";
import OrdersReporting from "../pages/Orders/OrdersReporting";
import CoinBarList from "../pages/SpotPrices/CoinBarList";
import GoldMeltedList from "../pages/SpotPrices/GoldMeltedList";
import SilverMeltedList from "../pages/SpotPrices/SilverMeltedList";
import PreInvoiceOrders from "../pages/Orders/PreInvoiceOrders";
import SellManage from "../pages/SellManage/SellManage";

const CreateSilverBarProduct = lazy(
  () => import("../pages/Products/CreateSilverBarProduct")
);
const EditSilverBarProduct = lazy(
  () => import("../pages/Products/EditSilverBarProduct")
);

const GlobalDiscountsList = lazy(
  () => import("../pages/GlobalDiscounts/GlobalDiscountsList")
);
const CreateGlobalDiscount = lazy(
  () => import("../pages/GlobalDiscounts/CreateGlobalDiscount")
);
const EditGlobalDiscount = lazy(
  () => import("../pages/GlobalDiscounts/EditGlobalDiscount")
);

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forget-password" element={<ForgetPasswordPage />} />
      <Route path="/verify-code" element={<VerifyCodePage />} />
      <Route path="/access-denied" element={<AccessDeniedPage />} />
      <Route path="*" element={<NotFoundPage />} />

      <Route element={<PrivateRoute />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/spot-prices/list">
          <Route path="coin-bar" index element={<CoinBarList />} />
          <Route path="gold-melted" index element={<GoldMeltedList />} />
          <Route path="silver-melted" index element={<SilverMeltedList />} />
        </Route>

        <Route path="/store">
          <Route path="buy" element={<BuyStore />} />
          <Route path="sell" element={<SellStore />} />
          <Route path="sell-back" element={<SellBackStore />} />
        </Route>

        <Route path="/making-charge-ranges">
          <Route path="" element={<WagesList />} />
          <Route path="representative" element={<WagesListRepresentative />} />
        </Route>

        <Route path="/categories">
          <Route path="" element={<CategoryList />} />
        </Route>

        <Route path="/products">
          <Route path="" element={<ProductsList />} />
          <Route path=":id/edit" element={<EditProduct />} />
          <Route path="create" element={<CreateProduct />} />
          <Route path="emami-coin/create" element={<CreateEmamiProduct />} />
          <Route path="emami-coin/:id/edit" element={<EditEmamiProduct />} />
          <Route path="sell-manage" element={<SellManage />} />
          <Route
            path="silver-bar/create"
            element={<CreateSilverBarProduct />}
          />
          <Route
            path="silver-bar/:id/edit"
            element={<EditSilverBarProduct />}
          />
        </Route>

        <Route path="/orders">
          <Route path="" element={<Reports />} />
          <Route path="today" element={<TodayOrders />} />
          <Route path="reporting" element={<OrdersReporting />} />
          <Route path="this-week" element={<WeeklyOrders />} />
          <Route path="customer" element={<CustomerOrders />} />
          <Route path="pre-invoice" element={<PreInvoiceOrders />} />
          <Route
            path="customer-representative"
            element={<RepresentativeOrders />}
          />
          <Route
            path="customer-representative-filter"
            element={<ReportRepresentativeOrders />}
          />
          <Route path="melted" element={<MeltedOrders />} />
          <Route path="melted-balanced" element={<MeltedBalancedOrders />} />
          <Route path="emami-coin" element={<EmamiCoinOrders />} />
          <Route path=":id" element={<OrderDetails />} />
        </Route>

        <Route path="/customers">
          <Route path="create" element={<CreateCustomer />} />
          <Route path=":id/edit" element={<EditCustomer />} />
          <Route path="" element={<CustomersList />} />
        </Route>

        <Route path="/discounts">
          <Route path="create" element={<CreateDiscount />} />
          <Route path=":id/edit" element={<EditDiscount />} />
          <Route path="" element={<DiscountsList />} />
        </Route>

        <Route path="/discounts-global">
          <Route path="" element={<GlobalDiscountsList />} />
          <Route path="create" element={<CreateGlobalDiscount />} />
          <Route path=":id/edit" element={<EditGlobalDiscount />} />
        </Route>

        <Route path="/users">
          <Route path="create" element={<CreateSeller />} />
          <Route path=":id/edit" element={<EditSeller />} />
          <Route path="" element={<SellersList />} />
        </Route>

        <Route path="/access-control">
          <Route path="roles/create" element={<CreateRole />} />
          <Route
            path="assign-routes-to-role/create"
            element={<PermissionManagement />}
          />
          <Route path="routes" element={<RolesList />} />
        </Route>

        <Route path="/campaigns">
          <Route path="create" element={<CreateCampaign />} />
          <Route path="" element={<CampaignsList />} />
          <Route path="customers-list" element={<ClubCustomersList />} />
          <Route path="send-message" element={<SendMessage />} />
          <Route path="sms-system" element={<SmsSystem />} />
        </Route>

        <Route path="/settings">
          <Route path="general/show" element={<GeneralSettings />} />
          <Route path="spot-price/show" element={<PriceSettings />} />
          <Route path="invoice/show" element={<InvoiceSettings />} />
        </Route>

        <Route path="/inventories">
          <Route path="" element={<InventoryList />} />
          <Route path="entry" element={<InventoryEntryList />} />
          <Route path="egress" element={<InventoryExitList />} />
          <Route path=":id" element={<InventoryDetails />} />
          <Route
            path="transfer-to-warehouse"
            element={<InventoryTransferToWarehouse />}
          />
        </Route>

        <Route path="/warehouse">
          <Route path="" element={<WarehouseList />} />
          <Route path="stock" element={<WarehouseStock />} />
          <Route path="increase-stock" element={<WarehouseIncreaseStock />} />
          <Route
            path="transfer-to-inventory"
            element={<WarehouseTransferToInventory />}
          />
          <Route path="transfers" element={<WarehouseTransfers />} />
        </Route>

        <Route path="/gold-transfers" element={<GoldTransferList />} />
        <Route path="/gold-transfers/create" element={<CreateGoldTransfer />} />
        <Route path="/gold-transfers/:id" element={<GoldTransferDetails />} />

        <Route path="/sliders">
          <Route path="" element={<SliderList />} />
        </Route>

        <Route path="/banks">
          <Route path="today" element={<TodayBanks />} />
          <Route path="filter" element={<FilterBanks />} />
        </Route>

        <Route path="/customers-representative">
          <Route path="" element={<Representative />} />
          <Route path="create" element={<CreateRepresentative />} />
          <Route path=":id/edit" element={<EditRepresentative />} />
        </Route>
      </Route>
    </Routes>
  );
};

export default AppRoutes;
