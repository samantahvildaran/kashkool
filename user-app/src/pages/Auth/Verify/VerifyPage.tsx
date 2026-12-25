// @ts-nocheck
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Link, useNavigate } from "react-router";
import { useEffect, useRef, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import axiosInstance from "../../../services/api/axiosConfig";
import { API_ENDPOINTS } from "../../../services/api/apiEndpoints";
import SubmitButton from "../../register/components/SubmitButton";
import { HiArrowSmallLeft } from "react-icons/hi2";
import useSettings from "../../../hooks/useSettings";

interface OtpFormValues {
  otp: string;
}

interface ApiVerifyOtpResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    customer: {
      id: number;
      full_name: string;
      username: string;
      roles: Array<{
        name: string;
        permissions: Array<{
          name: string;
        }>;
      }>;
      is_representative?: boolean;
    };
  };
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

const RESEND_OTP_TIMER_SECONDS = 180;

const VerifyPage = () => {
  const navigate = useNavigate();
  const mobileNumber = localStorage.getItem("mobile");

  const [resendTimer, setResendTimer] = useState(RESEND_OTP_TIMER_SECONDS);
  const timerRef = useRef<any>(null);
  const [showResendButton, setShowResendButton] = useState(false);

  const hasSubmittedRef = useRef(false);
  const otpInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!mobileNumber) {
      navigate("/login");
    }
  }, [mobileNumber, navigate]);

  useEffect(() => {
    if (resendTimer > 0) {
      timerRef.current = setTimeout(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    } else {
      setShowResendButton(true);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [resendTimer]);

  const validationSchema = Yup.object().shape({
    otp: Yup.string()
      .required("کد فعال‌سازی الزامی است")
      .length(4, "کد فعال‌سازی باید 4 رقمی باشد."),
  });

  // تبدیل اعداد فارسی به انگلیسی
  const convertPersianToEnglish = (input: string) => {
    const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
    const englishDigits = "0123456789";
    return input
      .split("")
      .map((char) => {
        const index = persianDigits.indexOf(char);
        return index !== -1 ? englishDigits[index] : char;
      })
      .join("");
  };

  const formik = useFormik<OtpFormValues>({
    initialValues: {
      otp: "",
    },
    validationSchema,
    onSubmit: async (values, { setSubmitting, setFieldValue }) => {
      setSubmitting(true);
      try {
        // اطمینان از تبدیل اعداد فارسی قبل از ارسال
        const englishOtp = convertPersianToEnglish(values.otp);

        const response = await axiosInstance.post<ApiVerifyOtpResponse>(
          API_ENDPOINTS.VERIFY_OTP,
          {
            mobile: mobileNumber,
            otp: englishOtp,
          }
        );

        if (response.data.success) {
          // @ts-ignore
          localStorage.setItem(
            "is_representative",
            response.data.data.customer.is_representative ? "true" : "false"
          );
          navigate("/", { replace: true });
        } else {
          setFieldValue("otp", ""); 
          setTimeout(() => {
            otpInputRef.current?.focus();
          }, 100);
          hasSubmittedRef.current = false;
        }
      } catch (err) {
        setFieldValue("otp", "");
        setTimeout(() => {
          otpInputRef.current?.focus();
        }, 100);
        hasSubmittedRef.current = false;
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handleBackPage = (): void => {
    localStorage.removeItem("mobile");
    navigate("/login");
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  const handleResendOtp = async () => {
    setResendTimer(RESEND_OTP_TIMER_SECONDS);
    setShowResendButton(false);

    const response = await axiosInstance.post<
      ApiLoginResponse | ApiErrorResponse
    >(API_ENDPOINTS.SEND_OTP, {
      mobile: localStorage.getItem("mobile")!,
    });

    if (response.data.success) {
      setResendTimer(RESEND_OTP_TIMER_SECONDS);
      setShowResendButton(false);
    }
  };

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9۰-۹]/g, ""); // فقط اعداد مجاز
    const englishValue = convertPersianToEnglish(value);

    if (englishValue.length <= 4) {
      formik.setFieldValue("otp", englishValue);
    }
  };

  useEffect(() => {
    if (
      formik.values.otp.length === 4 &&
      !formik.isSubmitting &&
      !hasSubmittedRef.current
    ) {
      formik.validateForm().then((errors) => {
        if (Object.keys(errors).length === 0) {
          hasSubmittedRef.current = true;
          formik.handleSubmit();
        }
      });
    }

    if (formik.values.otp.length < 4) {
      hasSubmittedRef.current = false;
    }
  }, [formik.values.otp, formik.isSubmitting]);

  const { settings } = useSettings();

  return (
    <div className="auth-page__background min-h-screen overflow-hidden flex items-center justify-center bg-grad-gold">
      <div className="flex flex-col items-center justify-center pt-8 mb-8 absolute top-7">
        <img
          src={settings?.logo_link ? settings.logo_link : "images/logo.png"}
          className="w-60"
          alt="logo"
        />
      </div>
      <div
        className={`w-full flex flex-col items-center bg-white px-6 py-8 max-md:px-4 max-md:py-6 rounded-t-3xl max-md:rounded-t-2xl shadow-xl transition-all duration-300 fixed bottom-0 max-w-lg`}
      >
        {/* Back Arrow icon */}
        <span
          onClick={handleBackPage}
          className="absolute size-8 max-md:size-6 cursor-pointer text-gray-300 top-4 left-4"
        >
          <HiArrowSmallLeft className="size-full" />
        </span>
        <h2 className="text-gray-500 text-xl max-md:text-base text-center font-black">
          کد فعال‌سازی
        </h2>
        <p className="text-base max-md:text-xs mt-4 max-md:mt-2 text-center text-gray-700">
          کد فعال‌سازی به شماره{" "}
          <span className="font-semibold dir-ltr text-left">
            {mobileNumber}
          </span>{" "}
          ارسال شد، آن را وارد کنید.
        </p>

        {/* Timer display or Resend button */}
        {showResendButton ? (
          <button
            onClick={handleResendOtp}
            className="text-[#D9B167] font-black text-xs mt-4 max-md:mt-2"
          >
            ارسال مجدد کد
          </button>
        ) : (
          <p className="text-gray-500 text-sm mt-4 max-md:mt-2">
            زمان باقیمانده:{" "}
            <span className="font-semibold">{formatTime(resendTimer)}</span>
          </p>
        )}

        <form
          onSubmit={formik.handleSubmit}
          className="space-y-5 w-full flex flex-col items-center"
        >
          <div className="mt-4 mb-6 flex justify-center">
            <input
              ref={otpInputRef}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={4}
              value={formik.values.otp}
              onChange={handleOtpChange}
              placeholder="- - - -"
              disabled={formik.isSubmitting}
              className={`
                w-48 h-12 text-center text-2xl font-bold tracking-[1rem] 
                border-2 rounded-lg outline-none transition-all duration-300
                placeholder:text-gray-300 placeholder:tracking-[1rem]
                ${
                  formik.touched.otp && formik.errors.otp
                    ? "border-red-500 text-red-500"
                    : "border-gray-300 focus:border-gray-500 text-gray-700"
                }
              `}
            />
          </div>
          <SubmitButton
            // @ts-ignore
            onClick={() => formik.submitForm}
            buttonText="تایید کد"
            isLoading={formik.isSubmitting}
          />
        </form>
        <p className="mt-6 max-md:mt-4 text-gray-500 font-medium max-md:font-light text-sm max-md:text-xs text-center">
          با ثبت نام در کشکول تمامی{" "}
          <Link to={"/terms?backUrl=/register"} className="text-gray-800">
            قوانین و شرایط
          </Link>{" "}
          را میپذیرم
        </p>
      </div>
    </div>
  );
};

export default VerifyPage;
