/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import type {
  City,
  DeliveryMethod,
  Province,
} from "../../utils/types/common.types";
import Select from "react-select";

interface DeliveryStepProps {
  onBackToCart: () => void;
  onSubmitOrder: () => void;
  deliveryId: number | null;
  address: string;
  provinceId: number | null;
  cityId: number | null;
  onDeliveryIdChange: (id: number | null) => void;
  onAddressChange: (address: string) => void;
  onProvinceIdChange: (id: number | null) => void;
  onCityIdChange: (id: number | null) => void;
  isSubmitting: boolean;
  deliveryMethods: DeliveryMethod[];
}

function DeliveryStep({
  onBackToCart,
  onSubmitOrder,
  deliveryId,
  address,
  provinceId,
  cityId,
  onDeliveryIdChange,
  onAddressChange,
  onProvinceIdChange,
  onCityIdChange,
  isSubmitting,
  deliveryMethods,
}: DeliveryStepProps) {
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [loadingProvinces, setLoadingProvinces] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [profileData, setProfileData] = useState<any>(null);
  const [initialAddressSet, setInitialAddressSet] = useState(false);

  const { callApi } = useApi<any>();

  useEffect(() => {
    fetchProvinces();
    fetchProfile();
  }, []);

  useEffect(() => {
    if (provinceId) {
      fetchCities(provinceId);
    } else {
      setCities([]);
    }
  }, [provinceId]);

  useEffect(() => {
    if (profileData && !initialAddressSet) {
      if (profileData.address && !address) {
        onAddressChange(profileData.address);
      }
      if (profileData.province_city?.province?.id && !provinceId) {
        onProvinceIdChange(profileData.province_city.province.id);
      }
      if (profileData.province_city?.id && !cityId) {
        onCityIdChange(profileData.province_city.id);
      }
      setInitialAddressSet(true);
    }
  }, [profileData, address, provinceId, cityId]);

  const fetchProfile = async () => {
    try {
      const response = await callApi("get", API_ENDPOINTS.PROFILE);
      if (response.success) {
        setProfileData(response.data);
      }
    } catch (err) {
      console.error("Error fetching profile", err);
    }
  };

  const fetchProvinces = async () => {
    setLoadingProvinces(true);
    try {
      const response = await callApi("get", API_ENDPOINTS.PROVINCE);
      if (response.success) {
        setProvinces(response.data);
      }
    } catch (error) {
      console.error("Error fetching provinces:", error);
    } finally {
      setLoadingProvinces(false);
    }
  };

  const fetchCities = async (provinceId: number) => {
    setLoadingCities(true);
    try {
      const response = await callApi(
        "get",
        `${API_ENDPOINTS.CITIES}?province_city_id=${provinceId}`
      );
      if (response.success) {
        setCities(response.data?.cities || []);
      }
    } catch (error) {
      console.error("Error fetching cities:", error);
    } finally {
      setLoadingCities(false);
    }
  };

  const showAddressFields = () => {
    if (!deliveryId) return false;
    const selectedMethod = deliveryMethods.find(
      (method) => method.id === deliveryId
    );
    return selectedMethod?.type?.slug === "delivery_type_post";
  };

  return (
    <div className="bg-white rounded-lg shadow p-4 mt-6">
      <h2 className="text-lg font-bold mb-4">روش ارسال</h2>

      <div className="mb-4">
        <label className="block mb-2">روش حمل و نقل:</label>
        <Select
          value={
            deliveryMethods?.find((method) => method.id === deliveryId) || null
          }
          onChange={(selectedOption) =>
            onDeliveryIdChange(selectedOption ? selectedOption.id : null)
          }
          options={deliveryMethods}
          getOptionLabel={(method) => method.name}
          getOptionValue={(method) => method.id.toString()}
          placeholder="انتخاب"
          className="w-full"
          classNamePrefix="select"
          isClearable
        />
      </div>

      {showAddressFields() && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block mb-2">استان:</label>
              {loadingProvinces ? (
                <div className="animate-pulse bg-gray-200 h-10 rounded-lg"></div>
              ) : (
                <Select
                  value={
                    provinces.find((province) => province.id === provinceId) ||
                    null
                  }
                  onChange={(selectedOption) =>
                    onProvinceIdChange(
                      selectedOption ? selectedOption.id : null
                    )
                  }
                  options={provinces}
                  getOptionLabel={(province) => province.name}
                  getOptionValue={(province) => province.id.toString()}
                  placeholder="انتخاب استان"
                  className="w-full"
                  classNamePrefix="select"
                  isClearable
                />
              )}
            </div>

            <div>
              <label className="block mb-2">شهر:</label>
              {loadingCities ? (
                <div className="animate-pulse bg-gray-200 h-10 rounded-lg"></div>
              ) : (
                <Select
                  value={cities.find((city) => city.id === cityId) || null}
                  onChange={(selectedOption) =>
                    onCityIdChange(selectedOption ? selectedOption.id : null)
                  }
                  options={cities}
                  getOptionLabel={(city) => city.name}
                  getOptionValue={(city) => city.id.toString()}
                  placeholder="انتخاب شهر"
                  className="w-full"
                  classNamePrefix="select"
                  isClearable
                  isDisabled={!provinceId}
                />
              )}
            </div>
          </div>

          <div className="mb-4">
            <label className="block mb-2">آدرس کامل:</label>
            <textarea
              value={address}
              onChange={(e) => onAddressChange(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 w-full"
              rows={3}
              placeholder="خیابان، پلاک، واحد، کدپستی و ..."
            />
          </div>
        </>
      )}

      <div className="flex gap-4 mt-6">
        <button
          onClick={onBackToCart}
          className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg font-bold"
        >
          بازگشت به سبد خرید
        </button>
        <button
          onClick={onSubmitOrder}
          disabled={
            isSubmitting ||
            (showAddressFields() && (!provinceId || !cityId || !address))
          }
          className={`flex-1 bg-[#00C569] text-white py-2 rounded-lg font-bold
            ${
              isSubmitting ||
              (showAddressFields() && (!provinceId || !cityId || !address))
                ? "opacity-70 cursor-not-allowed bg-gray-400"
                : ""
            }`}
        >
          {isSubmitting ? "در حال ثبت سفارش..." : "ثبت نهایی سفارش"}
        </button>
      </div>
    </div>
  );
}

export default DeliveryStep;
