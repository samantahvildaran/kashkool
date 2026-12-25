import axios from "axios";
import { API_BASE_URL } from "../../utils/constants";
import { handleError } from "../utils/handleError";
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 500000,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    handleError(error)
    return Promise.reject(error);
  }
);

export default axiosInstance;
