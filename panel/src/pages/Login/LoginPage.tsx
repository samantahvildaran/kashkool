/* eslint-disable @typescript-eslint/no-explicit-any */
import { Link, Navigate, useNavigate } from "react-router";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useEffect, useState } from "react";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Loading from "../../components/ui/elements/Loading";
import useSettings from "../../hooks/useSettings";
import LoginImages from "../../components/auth/LoginImages";
import axios from "axios";
import { API_BASE_URL } from "../../utils/constants";
import { Route } from "../../utils/types/common.types";
import { ArcaptchaWidget } from "arcaptcha-react";
import { handleError } from "../../services/utils/handleError";
import { authCheck } from "../../services/auth/authService";

interface LoginFormValues {
  username: string;
  password: string;
  remember: boolean;
}

interface ApiLoginResponse {
  success: boolean;
  message: string;
  data: {
    user: {
      id: number;
      full_name: string;
      username: string;
      roles: Array<{
        name: string;
        permissions: Array<{
          name: string;
        }>;
        routes: Route[];
      }>;
    };
  };
}

const LoginPage = () => {
  localStorage.removeItem("cached-menu-items");
  const navigate = useNavigate();
  const { settings, loading } = useSettings();
  const [arcaptchaToken, setArcaptchaToken] = useState<string | null>(null);
  const [showCaptcha, setShowCaptcha] = useState(false);

  const validationSchema = Yup.object().shape({
    username: Yup.string()
      .required("نام کاربری الزامی است")
      .min(3, "نام کاربری باید حداقل 3 کاراکتر باشد"),
    password: Yup.string()
      .required("رمز عبور الزامی است")
      .min(6, "رمز عبور باید حداقل 6 کاراکتر باشد"),
    remember: Yup.boolean(),
  });

  const handleArcaptchaCallback = (token: string) => {
    setArcaptchaToken(token);
  };

  const formik = useFormik<LoginFormValues>({
    initialValues: {
      username: "",
      password: "",
      remember: false,
    },
    validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      setSubmitting(true);

      try {
        const response = await axios.post<ApiLoginResponse>(
          API_BASE_URL + API_ENDPOINTS.LOGIN,
          {
            username: values.username,
            password: values.password,
            remember: values.remember,
            ...(showCaptcha &&
              arcaptchaToken && { "g-recaptcha-response": arcaptchaToken }),
          },
          {
            withCredentials: true,
          }
        );
        if (response.data?.data?.user) {
          if (!loading) {
            document.title = settings.panel_name || "مدیریت فروش طلای کشکول";

            const favicon = document.querySelector("link[rel='icon']");
            if (favicon) {
              favicon.setAttribute(
                "href",
                settings.logo_link || "/favicon.ico"
              );
            }
          }

          const { user } = response.data.data;

          const routeToKeyMap: Record<string, string> = {
            "v1.admin.products.stock-alerts": "stock-alerts-access",
            "v1.admin.spot-prices.index": "spot-prices-access",
            "v1.admin.orders.today": "orders-today",
            "v1.admin.bid-ask-spread.indexCoin": "bid-ask-spread-coin",
            "v1.admin.bid-ask-spread.index": "bid-ask-spread",
            "v1.admin.dashboard": "admin-dashboard",
            "v1.admin.settings.generalShow": "general-setting",
          };

          const userRoutes: Route[] = user?.roles[0]?.routes || [];

          Object.entries(routeToKeyMap).forEach(([routeName, storageKey]) => {
            const hasAccess = userRoutes.some(
              (route) => route.name === routeName
            );
            localStorage.setItem(storageKey, hasAccess.toString());
          });
          localStorage.setItem("user", JSON.stringify(user));
          navigate("/", { replace: true });
        } else {
          if (response?.data) {
            const errorResponse = response?.data as any;

            if (errorResponse.errors?.["g-recaptcha-response"]) {
              setShowCaptcha(true);
            }
          }
        }
      } catch (error: any) {
        handleError(error);
        const errorResponse = error?.response?.data as any;

        if (errorResponse?.errors?.["g-recaptcha-response"]) {
          setShowCaptcha(true);
        }
      } finally {
        setSubmitting(false);
      }
    },
  });
  const [isAuth, setIsAuth] = useState<boolean | null>(null);

  useEffect(() => {
    authCheck().then((res) => {
      if (res?.status === 200) setIsAuth(true);
      else setIsAuth(false);
    });
  }, []);

  if (isAuth) return <Navigate to="/" />;
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="grid items-end grid-cols-12 w-full">
        <div className="col-span-4 lg:block hidden">
          <LoginImages />
        </div>
        <div className="flex flex-col items-center w-full max-w-md mx-auto gap-4 lg:col-span-4 col-span-12">
          <img
            src={settings?.logo_link ? settings.logo_link : "/images/logo.png"}
            alt=""
            className="w-44 mb-2"
          />
          <div className=" w-full bg-white px-4 py-6 rounded-lg shadow-md">
            <form
              className="mt-8 space-y-5 px-5"
              onSubmit={formik.handleSubmit}
            >
              <div className="rounded-md  space-y-4">
                <div>
                  <label
                    htmlFor="username"
                    className="block text-sm font-medium text-gray-700"
                  >
                    نام کاربری
                  </label>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.username}
                    className={`mt-1 block w-full px-3 py-2 border ${
                      formik.touched.username && formik.errors.username
                        ? "border-red-500"
                        : "border-gray-300"
                    } rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500`}
                  />
                  {formik.touched.username && formik.errors.username && (
                    <p className="mt-1 text-sm text-red-600">
                      {formik.errors.username}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-gray-700"
                  >
                    رمز عبور
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.password}
                    className={`mt-1 block w-full px-3 py-2 border ${
                      formik.touched.password && formik.errors.password
                        ? "border-red-500"
                        : "border-gray-300"
                    } rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500`}
                  />
                  {formik.touched.password && formik.errors.password && (
                    <p className="mt-1 text-sm text-red-600">
                      {formik.errors.password}
                    </p>
                  )}
                </div>

                <div className="flex items-center">
                  <input
                    id="remember"
                    name="remember"
                    type="checkbox"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    checked={formik.values.remember}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <label
                    htmlFor="remember"
                    className="mr-2 block text-sm text-gray-900"
                  >
                    مرا به خاطر بسپار
                  </label>
                </div>
              </div>
              {showCaptcha && (
                <div className="mt-4">
                  <ArcaptchaWidget
                    site-key="upjx0j2kuy"
                    callback={handleArcaptchaCallback}
                    theme="light"
                    lang="fa"
                  />
                </div>
              )}
              <div>
                <button
                  type="submit"
                  disabled={formik.isSubmitting}
                  className={`group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white ${
                    formik.isSubmitting
                      ? "bg-[#051061]"
                      : "bg-[#051061] hover:bg-indigo-700"
                  } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500`}
                >
                  {formik.isSubmitting ? (
                    <>
                      در حال ورود...
                      <Loading />
                    </>
                  ) : (
                    "ورود"
                  )}
                </button>
              </div>
              <div className="flex justify-center">
                <Link
                  className="text-gray-500 text-center"
                  to={"/forget-password"}
                >
                  فراموشی رمز عبور
                </Link>
              </div>
            </form>
          </div>
          <h5 className="text-gray-500 text-xs absolute left-[50%] -translate-x-[50%] bottom-4">
            طراحی و توسعه : زاگرس رایان{" "}
          </h5>
        </div>
        <div className="col-span-4 lg:block hidden"></div>
      </div>
    </div>
  );
};

export default LoginPage;
