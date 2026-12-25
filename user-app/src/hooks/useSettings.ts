import { useEffect, useState } from "react";
import axiosInstance from "../services/api/axiosConfig";
import { API_ENDPOINTS } from "../services/api/apiEndpoints";
import type { AboutData } from "../utils/types/common.types";

const CACHE_EXPIRY_HOURS = 1;
const SETTINGS_KEY = "app_settings";

const useSettings = () => {
  const [settings, setSettings] = useState<Partial<AboutData>>({});
  const [loading, setLoading] = useState(true);

  const getCookie = (name: string) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(";").shift();
  };

  const setCookie = (name: string, value: string, hours: number) => {
    const date = new Date();
    date.setTime(date.getTime() + hours * 60 * 60 * 1000);
    document.cookie = `${name}=${value};expires=${date.toUTCString()};path=/`;
  };

  useEffect(() => {
    const loadSettings = async () => {
      const cachedSettings = getCookie(SETTINGS_KEY);

      if (cachedSettings) {
        setSettings(JSON.parse(cachedSettings));
        setLoading(false);
        return;
      }

      try {
        const response = await axiosInstance.get<{ data: AboutData }>(
          `${API_ENDPOINTS.ABOUT}`
        );

        const { panel_name, logo_link } = response.data.data;
        const essentialSettings = { panel_name, logo_link };

        setSettings(essentialSettings);
        setCookie(
          SETTINGS_KEY,
          JSON.stringify(essentialSettings),
          CACHE_EXPIRY_HOURS
        );
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  return { settings, loading };
};

export default useSettings;
