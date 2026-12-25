import { useForm, type SubmitHandler } from "react-hook-form";
import type { ConfirmRegisterRequest } from "../../../services/auth/auth.types";
import SubmitButton from "./SubmitButton";
import {
  useConfirmRegisterMutation,
  useRegisterMutation,
} from "../../../services/query/registerQueries";
import { useNavigate } from "react-router";
import { useEffect, useRef, useState } from "react";
import { HiArrowSmallLeft } from "react-icons/hi2";

interface Inputs {
  otp: string;
}

const OtpForm = () => {
  const [resendTimer, setResendTimer] = useState(180);
  const timerRef = useRef<any>(null);
  const [showResendButton, setShowResendButton] = useState(false);
  const userData = localStorage.getItem("register_data")!;
  const navigate = useNavigate();
  const [otp, setOtp] = useState("");
  const [hasError, setHasError] = useState(false);

  const { handleSubmit, reset } = useForm<Inputs>();

  const { isPending, mutate } = useConfirmRegisterMutation();
  const { mutate: ResendOtpMutate } = useRegisterMutation();

  const otpInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (otp.length === 4 && !isPending) {
      handleSubmit(onSubmit)();
    }
  }, [otp]);

  const onSubmit: SubmitHandler<Inputs> = () => {
    const confirmRegisterBody: ConfirmRegisterRequest = {
      ...JSON.parse(userData),
      otp,
    };

    mutate(confirmRegisterBody, {
      onSuccess: (data) => {
        localStorage.removeItem("register_data");
        localStorage.setItem(
          "is_representative",
          // @ts-ignore
          data?.data?.customer?.is_representative ? "true" : "false"
        );

        setHasError(false);
        navigate("/");
      },
      onError: () => {
        setOtp("");
        reset({ otp: "" });
        setHasError(true);
        setTimeout(() => {
          otpInputRef.current?.focus();
        }, 100);
      },
    });
  };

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

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9۰-۹]/g, ""); // فقط اعداد مجاز
    const englishValue = convertPersianToEnglish(value);

    if (englishValue.length <= 4) {
      setOtp(englishValue);
      if (hasError) {
        setHasError(false);
      }
    }
  };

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

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  const handleResendOtp = () => {
    const formData = JSON.parse(localStorage.getItem("register_data")!);
    setResendTimer(180);
    setShowResendButton(false);
    ResendOtpMutate(formData, {
      onSuccess: () => {
        setResendTimer(180);
        setShowResendButton(false);
      },
      onError: () => {
        setShowResendButton(true);
      },
    });
  };

  const handleBackPage = (): void => {
    localStorage.removeItem("register_data");
    navigate("/");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="relative">
      {/* Back Arrow icon */}
      <span
        onClick={handleBackPage}
        className="absolute size-8 max-md:size-6 cursor-pointer text-gray-300 top-4 left-4"
      >
        <HiArrowSmallLeft className="size-full" />
      </span>

      <div className="flex justify-center">
        {showResendButton ? (
          <button
            type="button"
            onClick={handleResendOtp}
            className="text-[#D9B167] font-black text-xs mt-4 max-md:mt-2"
          >
            ارسال مجدد کد
          </button>
        ) : (
          <p className="text-center text-gray-500 text-sm mt-4 max-md:mt-2">
            زمان باقیمانده:{" "}
            <span className="font-semibold">{formatTime(resendTimer)}</span>
          </p>
        )}
      </div>

      <div className="mt-4 mb-6 flex justify-center">
        <input
          ref={otpInputRef}
          type="text"
          inputMode="numeric"
          maxLength={4}
          autoComplete="one-time-code"
          value={otp}
          onChange={handleOtpChange}
          placeholder="- - - -"
          disabled={isPending}
          className={`
            w-48 h-12 text-center text-2xl font-bold tracking-[1rem] 
            border-2 rounded-lg outline-none transition-all duration-300
            placeholder:text-gray-300 placeholder:tracking-[1rem]
            ${
              hasError
                ? "border-red-500 text-red-500"
                : "border-gray-300 focus:border-gray-500 text-gray-700"
            }
          `}
        />
      </div>

      <SubmitButton
        // @ts-ignore
        onClick={() => handleSubmit(onSubmit)}
        buttonText="ورود"
        isLoading={isPending}
      />
    </form>
  );
};

export default OtpForm;
