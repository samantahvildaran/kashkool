/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import axiosInstance from "../services/api/axiosConfig";

type HttpMethod = "get" | "post" | "put" | "patch" | "delete";

interface ApiResponse<T, E = any> {
  success: boolean;
  message: string;
  data: T;
  status: number;
  extra_field?: E;
}

interface PaginatedData<T> {
  current_page: number;
  data: T[];
  last_page: number;
  total: number;
  per_page: number;
}

interface ApiOptions {
  isPaginated?: boolean;
  headers?: Record<string, string>;
}

const useApi = <T, E = any>() => {
  const [data, setData] = useState<T | null>(null);
  const [paginatedData, setPaginatedData] = useState<PaginatedData<T> | null>(
    null
  );
  const [extraFields, setExtraFields] = useState<E | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function callApi(
    method: HttpMethod,
    endpoint: string,
    payload?: any,
    isPaginated?: boolean
  ): Promise<ApiResponse<T, E>>;

  async function callApi(
    method: HttpMethod,
    endpoint: string,
    payload?: any,
    options?: ApiOptions
  ): Promise<ApiResponse<T, E>>;

  async function callApi(
    method: HttpMethod,
    endpoint: string,
    payload?: any,
    optionsOrPaginated?: boolean | ApiOptions
  ): Promise<ApiResponse<T, E>> {
    try {
      setIsLoading(true);
      setError(null);
      setExtraFields(null);

      const options: ApiOptions =
        typeof optionsOrPaginated === "boolean"
          ? { isPaginated: optionsOrPaginated }
          : optionsOrPaginated || {};

      const config = {
        headers: options.headers || {},
      };

      let response;
      switch (method) {
        case "get":
          response = await axiosInstance.get<ApiResponse<T, E>>(
            endpoint,
            config
          );
          break;
        case "post":
          response = await axiosInstance.post<ApiResponse<T, E>>(
            endpoint,
            payload,
            config
          );
          break;
        case "put":
          response = await axiosInstance.put<ApiResponse<T, E>>(
            endpoint,
            payload,
            config
          );
          break;
        case "patch":
          response = await axiosInstance.patch<ApiResponse<T, E>>(
            endpoint,
            payload,
            config
          );
          break;
        case "delete":
          response = await axiosInstance.delete<ApiResponse<T, E>>(endpoint, {
            data: payload,
            headers: config.headers,
          });
          break;
        default:
          throw new Error(`Method ${method} is not supported`);
      }

      if (response.data.success) {
        if (options.isPaginated) {
          setPaginatedData(response.data.data as PaginatedData<T>);
        } else {
          setData(response.data.data);
        }

        if (response.data.extra_field) {
          setExtraFields(response.data.extra_field);
        }
      } else {
        setError(response.data.message || "خطا در انجام عملیات");
      }

      return response.data;
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.errors?.error_message ||
        err.response?.data?.message ||
        err.message ||
        "خطا در ارتباط با سرور";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }

  return {
    data,
    paginatedData,
    extraFields,
    isLoading,
    error,
    callApi,
    reset: () => {
      setData(null);
      setPaginatedData(null);
      setExtraFields(null);
      setError(null);
    },
  };
};

export default useApi;
