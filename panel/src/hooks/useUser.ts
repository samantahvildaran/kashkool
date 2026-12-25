/* eslint-disable @typescript-eslint/no-unused-vars */
// import { deleteCookie, getCookie } from "../utils/helpers";
import { toast } from "react-toastify";
import { API_ENDPOINTS } from "../services/api/apiEndpoints";
import axiosInstance from "../services/api/axiosConfig";
import { User } from "../utils/types/common.types";
import useLocalStorage from "./useLocalStorage";

const useUser = () => {
  const [user] = useLocalStorage<User | null>("user", null);

  const logout = async () => {
    localStorage?.removeItem("user");
    localStorage?.removeItem("cached-menu-items");
    localStorage?.removeItem("app_settings");
    localStorage?.removeItem("stock-alerts-access");
    localStorage?.removeItem("spot-prices-access");
    localStorage?.removeItem("general-setting");
    localStorage?.removeItem("admin-dashboard");
    localStorage?.removeItem("bid-ask-spread");
    localStorage?.removeItem("bid-ask-spread-coin");
    localStorage?.removeItem("orders-today");
    await axiosInstance.get(`${API_ENDPOINTS.LOGOUT}`);
    toast.success("با موفقیت خارج شدید.")
    setTimeout(() => {
      window.location.href = "/login";
    }, 2000)
  };
  return {
    user,
    logout,
  };
};

export default useUser;
