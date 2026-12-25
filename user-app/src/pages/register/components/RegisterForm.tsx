import type { RegisterFormProp } from "../../../types/component-props.types";
import { useForm, type SubmitHandler } from "react-hook-form";
import { BASE_INPUT_CLASS } from "../../../constants/BASE_INPUT_CLASS";
import { useRegisterMutation } from "../../../services/query/registerQueries";
import clsx from "clsx";
import InputContainer from "./InputContainer";
import SubmitButton from "./SubmitButton";
import { Link } from "react-router";

export interface Inputs {
  mobile: string;
  full_name: string;
  address: string;
}

const RegisterForm = ({ setStep }: RegisterFormProp) => {
  const {
    register,
    formState: { errors },
    handleSubmit,
    setValue,
  } = useForm<Inputs>();
  const { isPending, mutate } = useRegisterMutation();

  // تبدیل اعداد فارسی به انگلیسی
  const convertPersianToEnglish = (input: string) => {
    const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
    const englishDigits = "0123456789";
    return input.split('').map(char => {
      const index = persianDigits.indexOf(char);
      return index !== -1 ? englishDigits[index] : char;
    }).join('');
  };

  // جلوگیری از وارد کردن اعداد فارسی در فیلد mobile
  const handleMobileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // تبدیل اعداد فارسی به انگلیسی
    const value = convertPersianToEnglish(e.target.value);
    setValue("mobile", value);
  };

  const onSubmit: SubmitHandler<Inputs> = (formData) => {
    // اطمینان از تبدیل اعداد فارسی به انگلیسی قبل از ارسال
    const processedData = {
      ...formData,
      mobile: convertPersianToEnglish(formData.mobile)
    };

    mutate(processedData, {
      onSuccess: () => {
        // Save temporary user data into local storage
        localStorage.setItem("register_data", JSON.stringify(processedData));
        setStep(2);
      },
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="mt-10 max-md:mt-6 flex flex-col gap-y-4 max-md:gap-y-3">
        {/* Register Form ( phone number input ) */}
        <InputContainer className="h-12 max-md:h-10" error={errors} name={"mobile"}>
          <input
            lang="en"
            inputMode="numeric"
            disabled={isPending}
            {...register("mobile", {
              required: "شماره موبایل الزامی است",
              pattern: {
                value: /^(\+98|0)?9\d{9}$/,
                message: "فرمت شماره تلفن وارد شده اشتباه است.",
              },
            })}
            placeholder="شماره موبایل"
            type="text"
            onChange={handleMobileInputChange}
            className={clsx(
              `${BASE_INPUT_CLASS} px-2 !text-base max-md:!text-xs placeholder:text-base max-md:placeholder:text-xs`,
              {
                "!border-red-500 !text-red-500 !placeholder:text-red-500":
                  errors.mobile?.message,
              }
            )}
          />
        </InputContainer>

        <div className="w-full flex items-start gap-x-4 max-md:gap-x-2">
          {/* Register Form ( full_name input ) */}
          <InputContainer className="h-12 max-md:h-10" error={errors} name={"full_name"}>
            <input
              disabled={isPending}
              {...register("full_name", {
                required: "نام و نام خانوادگی الزامی است",
              })}
              placeholder="نام و نام خانوادگی"
              type="text"
              className={clsx(
                `${BASE_INPUT_CLASS} px-2 !text-base max-md:!text-xs placeholder:text-base max-md:placeholder:text-xs`,
                {
                  "!border-red-500 !text-red-500 !placeholder:text-red-500":
                    errors.full_name?.message,
                }
              )}
            />
          </InputContainer>

          {/* Register Form ( address input ) */}
          <InputContainer className="h-12 max-md:h-10" error={errors} name={"address"}>
            <input
              disabled={isPending}
              {...register("address", {
                required: "آدرس الزامی است",
              })}
              placeholder="آدرس محل سکونت"
              type="text"
              className={clsx(
                `${BASE_INPUT_CLASS} px-2 !text-base max-md:!text-xs placeholder:text-base max-md:placeholder:text-xs`,
                {
                  "!border-red-500 !text-red-500 !placeholder:text-red-500":
                    errors.address?.message,
                }
              )}
            />
          </InputContainer>
        </div>

        <span className="text-xs font-medium text-gray-500 text-center">
          حساب دارید ؟{" "}
          <Link className="text-gray-800" to="/login">
            وارد شوید
          </Link>
        </span>

        {/* Register Form ( submit button ) */}
        <SubmitButton buttonText="ثبت نام" isLoading={isPending} />
      </div>
    </form>
  );
};

export default RegisterForm;