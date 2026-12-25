import { type AxiosResponse } from "axios";
import type { Inputs } from "../../pages/register/components/RegisterForm";
import { API_ENDPOINTS } from "../api/apiEndpoints";
import axiosInstance from "../api/axiosConfig";
import type {
  ConfirmRegisterRequest,
  ConfirmRegisterResponse,
  LoginRequest,
  LoginResponse,
  RegisterResponse,
} from "./auth.types";

// Old Code
export const login = async (data: LoginRequest): Promise<LoginResponse> => {
  const response = await axiosInstance.post("/auth/login", data);
  return response.data;
};

// -----------------------------------
// New Version ( with error handling )
export const register = async (data: Inputs): Promise<RegisterResponse> => {
  const response: AxiosResponse<RegisterResponse> = await axiosInstance.post(
    API_ENDPOINTS.REGISTER,
    {
      ...data,
    }
  );
  return response.data;
};

export const confirmRegister = async (
  data: ConfirmRegisterRequest
): Promise<ConfirmRegisterResponse> => {
  const response: AxiosResponse<ConfirmRegisterResponse> =
    await axiosInstance.post(API_ENDPOINTS.REGISTER_CONFIRM, { ...data });
  return response.data;
};

export const authCheck = async () => {
  const response = await axiosInstance.get(API_ENDPOINTS.AUTH_CHECK);
  return response.data;
};

export const aboutUs = async () => {
  const response = await axiosInstance.get(API_ENDPOINTS.ABOUT);
  return response.data
}