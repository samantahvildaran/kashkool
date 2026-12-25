import { Routes, Route } from "react-router";
import NotFoundPage from "../pages/not-found/NotFoundPage";
import SellCartPage from "../pages/Cart/SellCart";
import PrivateRoute from "./PrivateRoute";
import LoginPage from "../pages/Auth/Login/LoginPage";
import HomePage from "../pages/Home/HomePage";
import TermsPage from "../pages/Auth/Terms/TermsPage";
import VerifyPage from "../pages/Auth/Verify/VerifyPage";
import ProfilePage from "../pages/Profile/ProfilePage";
import InventoryPage from "../pages/Profile/Inventory";
import EditProfilePage from "../pages/Profile/EditProfile";
import BuyListPage from "../pages/Profile/BuyList";
import SellListPage from "../pages/Profile/SellList";
import AboutUsPage from "../pages/Profile/AboutUs";
import ContactUsPage from "../pages/Profile/ContactUs";
import SupportPage from "../pages/Profile/Support";
import OrdersPage from "../pages/Orders/Orders";
import CartPage from "../pages/Cart/Cart";
import MeltedPage from "../pages/Home/MeltedPage";
import SuccessPage from "../pages/Payment/Success";
import FailedPage from "../pages/Payment/Failed";
import OrderDetails from "../pages/Orders/OrderDetails";
import SuccessMeltedPage from "../pages/Payment/SuccessMeltedPage";
import ProductsPage from "../pages/Products/ProductsPage";
import RegisterPage from "../pages/register/RegisterPage";
import AccessDeniedPage from "../pages/access-denied/AccessDeniedPage";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route path="register" element={<RegisterPage />} />
      <Route path="terms" element={<TermsPage />} />
      <Route path="access-denied" element={<AccessDeniedPage />} />
      <Route path="verify" element={<VerifyPage />} />
      <Route path="*" element={<NotFoundPage />} />
      <Route element={<PrivateRoute />}>
        <Route index element={<HomePage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="melted" element={<MeltedPage />} />
        <Route path="orders">
          <Route index element={<OrdersPage />} />
          <Route path=":id" element={<OrderDetails />} />
        </Route>
        <Route path="cart" element={<CartPage />} />
        <Route path="sell-cart" element={<SellCartPage />} />
        <Route path="profile">
          <Route index element={<ProfilePage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="edit" element={<EditProfilePage />} />
          <Route path="buy-list" element={<BuyListPage />} />
          <Route path="sell-list" element={<SellListPage />} />
          <Route path="about-us" element={<AboutUsPage />} />
          <Route path="contact-us" element={<ContactUsPage />} />
          <Route path="support" element={<SupportPage />} />
        </Route>
        <Route path="payment">
          <Route path="success" element={<SuccessPage />} />
          <Route path="melted/success" element={<SuccessMeltedPage />} />
          <Route path="failed" element={<FailedPage />} />
        </Route>
      </Route>
    </Routes>
  );
};

export default AppRoutes;
