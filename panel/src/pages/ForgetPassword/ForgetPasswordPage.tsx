/* eslint-disable @typescript-eslint/no-explicit-any */
import { Link, useNavigate } from "react-router";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useRef, useState } from "react";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import axiosInstance from "../../services/api/axiosConfig";
import Loading from "../../components/ui/elements/Loading";
import LoginImages from "../../components/auth/LoginImages";
import { ArcaptchaWidget } from "arcaptcha-react";
import { toast } from "react-toastify";

interface ForgetPasswordValues {
  username: string;
  mobile: string;
}

interface ApiLoginResponse {
  success: boolean;
  message: string;
  data: {
    message: string;
    otp: string;
  };
}

interface ApiErrorResponse {
  success: boolean;
  message: string;
  errors?: {
    username?: string[];
    mobile?: string[];
    "g-recaptcha-response"?: string[];
  };
  status: number;
}

const ForgetPasswordPage = () => {
  const navigate = useNavigate();
  const arcaptchaRef = useRef<any>(null);
  const [arcaptchaToken, setArcaptchaToken] = useState<string | null>(null);
  const [showCaptcha, setShowCaptcha] = useState(false);

  const validationSchema = Yup.object().shape({
    username: Yup.string()
      .required("نام کاربری الزامی است")
      .min(3, "نام کاربری باید حداقل 3 کاراکتر باشد"),
    mobile: Yup.string()
      .required("شماره تماس الزامی است")
      .matches(/^09[0-9]{9}$/, "شماره تماس معتبر نیست"),
  });

  const handleArcaptchaCallback = (token: string) => {
    setArcaptchaToken(token);
  };

  const formik = useFormik<ForgetPasswordValues>({
    initialValues: {
      username: "",
      mobile: "",
    },
    validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      setSubmitting(true);

      try {
        const response = await axiosInstance.post<
          ApiLoginResponse | ApiErrorResponse
        >(API_ENDPOINTS.RESET_PASSWORD, {
          username: values.username,
          mobile: values.mobile,
          ...(showCaptcha &&
            arcaptchaToken && { "g-recaptcha-response": arcaptchaToken }),
        });

        if (response.data.success) {
          toast.success("کد تایید با موفقیت ارسال شد.");
          localStorage.setItem("mobile", values.mobile);
          navigate("/verify-code");
        } else {
          const errorResponse = response.data as ApiErrorResponse;

          if (errorResponse.errors?.["g-recaptcha-response"]) {
            setShowCaptcha(true);
            toast.error("لطفاً کپچا را تکمیل کنید.");
          } else {
            toast.error(errorResponse.message || "خطایی رخ داده است.");
          }
        }
      } catch (error: any) {
        const errorResponse = error?.response?.data as ApiErrorResponse;

        if (errorResponse?.errors?.["g-recaptcha-response"]) {
          setShowCaptcha(true);
        }
      } finally {
        setSubmitting(false);
        if (showCaptcha) {
          arcaptchaRef.current?.resetCaptcha();
          setArcaptchaToken(null);
        }
      }
    },
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="grid items-end grid-cols-12 w-full">
        <div className="col-span-4 lg:block hidden">
          <LoginImages />
        </div>
        <div className="flex flex-col items-center w-full max-w-md mx-auto gap-4 lg:col-span-4 col-span-12">
          <img src="/images/logo.png" alt="" className="w-44 mb-2" />
          <div className="w-full bg-white px-4 py-6 rounded-lg shadow-md">
            <form className="mt-8 space-y-5 px-5" onSubmit={formik.handleSubmit}>
              <div className="rounded-md space-y-4">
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
                    className={`mt-1 block w-full px-3 py-2 border ${formik.touched.username && formik.errors.username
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
                    htmlFor="mobile"
                    className="block text-sm font-medium text-gray-700"
                  >
                    شماره همراه
                  </label>
                  <input
                    id="mobile"
                    name="mobile"
                    type="tel"
                    autoComplete="tel"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.mobile}
                    className={`mt-1 block w-full px-3 py-2 border ${formik.touched.mobile && formik.errors.mobile
                      ? "border-red-500"
                      : "border-gray-300"
                      } rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500`}
                  />
                  {formik.touched.mobile && formik.errors.mobile && (
                    <p className="mt-1 text-sm text-red-600">
                      {formik.errors.mobile}
                    </p>
                  )}
                </div>
              </div>

              {showCaptcha && (
                <div className="mt-4">
                  <ArcaptchaWidget
                    site-key="o452to71e4"
                    callback={handleArcaptchaCallback}
                    theme="light"
                    lang="fa"
                  />
                </div>
              )}

              <div>
                <button
                  type="submit"
                  disabled={formik.isSubmitting || (showCaptcha && !arcaptchaToken)}
                  className={`group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white ${formik.isSubmitting || (showCaptcha && !arcaptchaToken)
                    ? "bg-[#051061] cursor-not-allowed"
                    : "bg-[#051061] hover:bg-indigo-700"
                    } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500`}
                >
                  {formik.isSubmitting ? (
                    <>
                      <Loading />
                    </>
                  ) : (
                    "ارسال کد"
                  )}
                </button>
              </div>
              <div className="flex justify-center">
                <Link className="text-gray-500 text-center" to={"/login"}>
                  صفحه ورود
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

export default ForgetPasswordPage;