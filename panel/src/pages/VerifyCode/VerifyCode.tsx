/* eslint-disable @typescript-eslint/no-explicit-any */
import { Link, useNavigate } from "react-router";
import { useFormik } from "formik";
import * as Yup from "yup";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import axiosInstance from "../../services/api/axiosConfig";
import Loading from "../../components/ui/elements/Loading";
import { toast } from "react-toastify";
import OtpInput from "react-otp-input";
import LoginImages from "../../components/auth/LoginImages";

interface VerifyCodeValues {
  otp: string;
  new_password: string;
  new_password_confirmation: string;
}

interface ApiLoginResponse {
  success: boolean;
  message: string;
  data: {
    message: string;
  };
}

const VerifyCodePage = () => {
  const navigate = useNavigate();
  const mobile =
    typeof window !== "undefined" ? localStorage.getItem("mobile") : null;
  const validationSchema = Yup.object().shape({
    otp: Yup.string()
      .matches(/^\d{4}$/, "کد وارد شده صحیح نیست")
      .required("کد تایید را وارد کنید"),
    new_password: Yup.string()
      .required("کلمه عبور نمی\u200Cتواند خالی باشد")
      .min(8, "کلمه عبور نباید کوتاه تر از 8 کاراکتر باشد")
      .matches(
        /^(?=.*[a-zA-Zآ-ی])(?=.*\d).{8,}$/,
        "کلمه عبور باید شامل حروف و اعداد باشد"
      ),
    new_password_confirmation: Yup.string()
      .required("تکرار کلمه عبور نمی\u200Cتواند خالی باشد")
      .oneOf(
        [Yup.ref("new_password")],
        "تکرار کلمه عبور باید با کلمه عبور مطابقت داشته باشد"
      )
      .required("تکرار کلمه عبور الزامی است"),
  });

  const formik = useFormik<VerifyCodeValues>({
    initialValues: {
      otp: "",
      new_password: "",
      new_password_confirmation: "",
    },
    validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      setSubmitting(true);

      try {
        const response = await axiosInstance.post<ApiLoginResponse>(
          API_ENDPOINTS.RESET_PASSWORD_CONFIRM,
          {
            otp: values.otp,
            new_password: values.new_password,
            new_password_confirmation: values.new_password_confirmation,
            mobile: mobile,
          }
        );

        if (response.data.success) {
          toast.success(response?.data?.data?.message);
          navigate("/login");
        }
      } finally {
        setSubmitting(false);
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
          <img src="/images/logo.png" alt="" className="w-28 mb-2" />
          <div className=" w-full bg-white px-4 py-6 rounded-lg shadow-md">
            <form
              className="mt-8 space-y-5 px-5"
              onSubmit={formik.handleSubmit}
            >
              <div className="rounded-md space-y-4">
                <p className="text-center text-sm w-full">
                  کد ارسال شده به شماره: {mobile} را وارد کنید.
                </p>
                <OtpInput
                  value={formik.values.otp}
                  onChange={(otp) => {
                    if (formik.values.otp !== otp) {
                      formik.setFieldValue("otp", otp);
                    }
                  }}
                  inputType="number"
                  numInputs={4}
                  containerStyle="mt-3 dir-ltr flex gap-x-4 justify-center"
                  inputStyle={`text-center min-w-[40px] border  bg-secondary-light  rounded-lg py-2 ${formik.touched.otp && formik.errors.otp
                    ? "border-red-500"
                    : "border border-gray-400"
                    } focus:outline-none`}
                  renderInput={(props) => <input {...props} />}
                />
              </div>
              <div>
                <label
                  htmlFor="new_password"
                  className="block text-sm font-medium text-gray-700"
                >
                  کلمه عبور
                </label>
                <input
                  id="new_password"
                  name="new_password"
                  type="password"
                  autoComplete="new_password"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.new_password}
                  className={`mt-1 block w-full px-3 py-2 border ${formik.touched.new_password && formik.errors.new_password
                    ? "border-red-500"
                    : "border-gray-300"
                    } rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500`}
                />
                {formik.touched.new_password && formik.errors.new_password && (
                  <p className="mt-1 text-sm text-red-600">
                    {formik.errors.new_password}
                  </p>
                )}
              </div>
              <div>
                <label
                  htmlFor="new_password_confirmation"
                  className="block text-sm font-medium text-gray-700"
                >
                  تکرار کلمه عبور
                </label>
                <input
                  id="new_password_confirmation"
                  name="new_password_confirmation"
                  type="password"
                  autoComplete="new_password_confirmation"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.new_password_confirmation}
                  className={`mt-1 block w-full px-3 py-2 border ${formik.touched.new_password_confirmation &&
                    formik.errors.new_password_confirmation
                    ? "border-red-500"
                    : "border-gray-300"
                    } rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500`}
                />
                {formik.touched.new_password_confirmation &&
                  formik.errors.new_password_confirmation && (
                    <p className="mt-1 text-sm text-red-600">
                      {formik.errors.new_password_confirmation}
                    </p>
                  )}
              </div>
              <div>
                <button
                  type="submit"
                  disabled={formik.isSubmitting}
                  className={`group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white ${formik.isSubmitting
                    ? "bg-[#051061] cursor-not-allowed"
                    : "bg-[#051061] hover:bg-indigo-700"
                    } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500`}
                >
                  {formik.isSubmitting ? (
                    <>
                      در حال ارسال اطلاعات...
                      <Loading className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
                    </>
                  ) : (
                    "ثبت کلمه عبور"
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
          <h5 className="text-gray-500 text-sm">
            طراحی و توسعه : زاگرس رایان{" "}
          </h5>
        </div>
        <div className="col-span-4 lg:block hidden"></div>
      </div>
    </div>
  );
};

export default VerifyCodePage;
