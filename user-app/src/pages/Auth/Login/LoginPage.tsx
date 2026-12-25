/* eslint-disable @typescript-eslint/no-explicit-any */
import { Link, useNavigate } from "react-router";
import { useFormik } from "formik";
import * as Yup from "yup";
import { API_ENDPOINTS } from "../../../services/api/apiEndpoints";
import axiosInstance from "../../../services/api/axiosConfig";
import Loading from "../../../components/ui/elements/Loading";
import { ArcaptchaWidget } from "arcaptcha-react";
import { useRef, useState } from "react";
import useSettings from "../../../hooks/useSettings";

interface MobileFormValues {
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
    mobile?: string[];
    "g-recaptcha-response"?: string[];
  };
  status: number;
}

const LoginPage = () => {
  const navigate = useNavigate();
  const arcaptchaRef = useRef<any>(null);
  const [arcaptchaToken, setArcaptchaToken] = useState<string | null>(null);
  const [showCaptcha, setShowCaptcha] = useState(false);

  const validationSchema = Yup.object().shape({
    mobile: Yup.string()
      .required("شماره تماس الزامی است")
      .matches(/^09[0-9]{9}$/, "شماره تماس معتبر نیست"),
  });

  const handleArcaptchaCallback = (token: string) => {
    setArcaptchaToken(token);
  };

  // تبدیل اعداد فارسی به انگلیسی
  const convertPersianToEnglish = (input: string) => {
    const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
    const englishDigits = "0123456789";
    return input.split('').map(char => {
      const index = persianDigits.indexOf(char);
      return index !== -1 ? englishDigits[index] : char;
    }).join('');
  };

  const formik = useFormik<MobileFormValues>({
    initialValues: {
      mobile: "",
    },
    validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      setSubmitting(true);
      try {
        // اطمینان از تبدیل اعداد فارسی به انگلیسی قبل از ارسال
        const processedMobile = convertPersianToEnglish(values.mobile);
        
        const response = await axiosInstance.post< 
          ApiLoginResponse | ApiErrorResponse
        >(API_ENDPOINTS.SEND_OTP, {
          mobile: processedMobile,
          ...(showCaptcha && arcaptchaToken && { "g-recaptcha-response": arcaptchaToken }),
        });

        if (response.data.success) {
          localStorage.setItem("mobile", processedMobile);
          navigate(`/verify`);
        } else {
          const errorResponse = response.data as ApiErrorResponse;
          if (errorResponse.errors?.["g-recaptcha-response"]) {
            setShowCaptcha(true);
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

  // جلوگیری از وارد کردن اعداد فارسی و تبدیل آنها به انگلیسی
  const handleMobileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // تبدیل اعداد فارسی به انگلیسی
    const value = convertPersianToEnglish(e.target.value);
    formik.setFieldValue("mobile", value);
  };

  const { settings } = useSettings();

  return (
    <div className="auth-page__background min-h-svh overflow-hidden flex items-center justify-center bg-grad-gold">
      <div className="flex flex-col items-center justify-center absolute top-0">
        <img
          // src={settings?.logo_link ? settings.logo_link : "/images/logo.png"}
          src={"/images/logo.png"}
          className="object-cover size-70 max-md:size-40"
        />
      </div>
      <div
        className={`w-full flex flex-col items-center bg-white px-6 py-8 max-md:px-4 max-md:py-6 rounded-t-2xl shadow-xl transition-all duration-300 fixed bottom-0 max-w-lg`}
      >
        <h2 className="text-gray-500 text-xl max-md:text-base text-center font-black">
          ورود
        </h2>
        <p className="text-base max-md:text-xs mt-4 max-md:mt-2 text-gray-400 text-center">
          پس از وارد کردن شماره همراه، کد ورود برای شما ارسال می‌شود.
        </p>

        <form
          className="mt-10 max-md:mt-6 space-y-5 w-full flex flex-col items-center"
          onSubmit={formik.handleSubmit}
        >
          <div className="rounded-md space-y-4 w-full">
            <div>
              <input
                id="mobile"
                name="mobile"
                inputMode="numeric"
                type="tel"
                disabled={formik.isSubmitting}
                autoComplete="tel"
                onChange={handleMobileInputChange}
                onBlur={(e) => {
                  formik.handleBlur(e);
                }}
                value={formik.values.mobile}
                placeholder="شماره تلفن همراه"
                className={`!w-full !h-12 max-md:!h-10 !border !border-gray-200 focus:!border-gray-400 !rounded-lg !text-gray-500 !transition-all ${
                  formik.touched.mobile && formik.errors.mobile
                    ? "!border-red-500 !text-red-500 placeholder:!text-red-500"
                    : "!border-gray-200"
                } !px-2 !text-base max-md:!text-xs placeholder:!text-base max-md:placeholder:!text-xs`}
                style={{ direction: "ltr", textAlign: "right" }}
              />
              {formik.touched.mobile && formik.errors.mobile && (
                <p className="block mt-2 max-md:mt-1 text-red-500 font-medium max-md:font-light text-xs max-md:text-[10px]">
                  {formik.errors.mobile}
                </p>
              )}
            </div>
          </div>

          {showCaptcha && (
            <div className="mt-4">
              <ArcaptchaWidget
                site-key="upjx0j2juy"
                callback={handleArcaptchaCallback}
                theme="light"
                lang="fa"
              />
            </div>
          )}

          <span className="text-xs font-medium text-gray-500">
            حساب ندارید ؟{" "}
            <Link className="text-gray-800" to="/register">
              ثبت نام کنید
            </Link>
          </span>
          <button
            type="submit"
            disabled={formik.isSubmitting || (showCaptcha && !arcaptchaToken)}
            className={`!mb-0 w-full h-12 max-md:h-10 bg-grad-gold rounded-lg flex items-center justify-center text-white font-bold text-base max-md:text-xs ${
              formik.isSubmitting || (showCaptcha && !arcaptchaToken)
                ? "bg-grad-gold opacity-70 cursor-not-allowed"
                : "bg-grad-gold hover:bg-opacity-90"
            } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors duration-300`}
          >
            {formik.isSubmitting ? (
              <div className="flex items-center">
                در حال ورود...
                <Loading className="animate-spin mr-3 h-5 w-5 text-white" />
              </div>
            ) : (
              "ورود"
            )}
          </button>
          <p className="mt-6 max-md:mt-4 text-gray-500 font-medium max-md:font-light text-sm max-md:text-xs text-center">
            با ثبت نام در کشکول تمامی{" "}
            <Link to={"/terms?backUrl=/register"} className="text-gray-800">
              قوانین و شرایط
            </Link>{" "}
            را میپذیرم
          </p>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;