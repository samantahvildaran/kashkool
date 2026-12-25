import { API_ENDPOINTS } from "../api/apiEndpoints";
import axiosInstance from "../api/axiosConfig";
import { LoginRequest, LoginResponse } from "./auth.types";

export const login = async (data: LoginRequest): Promise<LoginResponse> => {
  const response = await axiosInstance.post("/auth/login", data);
  return response.data;
};

// Used `any` here because of limited time and unknown response details
export const authCheck = async (): Promise<any> => {
  const response = await axiosInstance.get(API_ENDPOINTS.AUTH_CHECK)
  return response.data
}