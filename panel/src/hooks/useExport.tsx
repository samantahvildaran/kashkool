/* eslint-disable @typescript-eslint/no-explicit-any */
import axiosInstance from "../services/api/axiosConfig";
import { toast } from "react-hot-toast";

const useExport = () => {
  const handleExport = async (
    endpoint: string,
    filters: Record<string, any>,
    defaultFileName: string = "data.xlsx"
  ) => {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== "") {
        params.append(key, value.toString());
      }
    });

    params.append("export", "excel");

    const response = await axiosInstance.get(endpoint, {
      params,
      responseType: "blob",
    });

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;

    const contentDisposition = response.headers["content-disposition"];
    const fileName = contentDisposition
      ? contentDisposition.split("filename=")[1]
      : defaultFileName;

    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();

    if (link.parentNode) {
      link.parentNode.removeChild(link);
    }
    window.URL.revokeObjectURL(url);

    toast.success("فایل با موفقیت دانلود شد.");
  };

  return { handleExport };
};

export default useExport;
