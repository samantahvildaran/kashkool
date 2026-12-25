import { useEffect, useState } from "react";
import axiosInstance from "../services/api/axiosConfig";
import { API_ENDPOINTS } from "../services/api/apiEndpoints";
import { GeneralSettings } from "../utils/types/common.types";

const useSettings = () => {
  const [settings, setSettings] = useState<Partial<GeneralSettings>>({});
  const [loading, setLoading] = useState(true);

  const getCookie = (name: string): string | null => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(";").shift() || null;
    return null;
  };

  const setCookie = (name: string, value: string, hours: number) => {
    const date = new Date();
    date.setTime(date.getTime() + hours * 60 * 60 * 1000);
    const expires = `expires=${date.toUTCString()}`;
    document.cookie = `${name}=${value}; ${expires}; path=/`;
  };

  useEffect(() => {
    const loadSettings = async () => {
      const cachedSettings = getCookie("app_settings");
      const lastUpdated = getCookie("app_settings_last_updated");

      if (cachedSettings && lastUpdated) {
        const lastUpdatedTime = parseInt(lastUpdated, 10);
        const currentTime = new Date().getTime();
        const oneHour = 5 * 60 * 1000;

        if (currentTime - lastUpdatedTime < oneHour) {
          setSettings(JSON.parse(cachedSettings));
          setLoading(false);
          return;
        }
      }

      try {
          const response = await axiosInstance.get<{ data: GeneralSettings }>(
            `${API_ENDPOINTS.GENERAL_SETTING_SHOW}`
          );

          const { panel_name, logo_link } = response.data.data;
          const essentialSettings = { panel_name, logo_link };
          const currentTime = new Date().getTime();

          setSettings(essentialSettings);
          setCookie("app_settings", JSON.stringify(essentialSettings), 1);
          setCookie("app_settings_last_updated", currentTime.toString(), 1);
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  return { settings, loading };
};

export default useSettings;
