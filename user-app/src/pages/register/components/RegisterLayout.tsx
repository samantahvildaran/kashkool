import RegisterForm from "./RegisterForm"
import RegisterOtp from "./RegisterOtp"
import { useState } from "react"
import { Link } from "react-router"

const RegisterLayout = () => {
    const [step, setStep] = useState<1 | 2>(1)

    return (
        <div className="container">
            <div className="fixed bottom-0 left-1/2 right-1/2 translate-x-1/2 h-10 rounded-t-3xl max-md:rounded-t-2xl h-auto bg-white max-w-120 w-full px-6 py-8 max-md:px-4 max-md:py-6">
                {/* Register Form Header */}
                <div className="text-center">
                    <h4 className="text-gray-500 text-xl max-md:text-base text-center font-black">{step === 1 ? 'ثبت نام' : 'کد را وارد کنید'}</h4>
                    <p className={`${step === 2 ? 'text-gray-700' : 'text-gray-500'} text-base max-md:text-xs mt-4 max-md:mt-2 text-center`}>{step === 1 ? 'پس از وارد کردن شماره تلفن کد ورود برای شما ارسال میشود' : 'کد ارسال شده به شماره تلفن خود را وارد کنید'}</p>
                </div>
                {step === 1 ? <RegisterForm setStep={setStep} /> : <RegisterOtp />}
                <p className="mt-6 max-md:mt-4 text-gray-500 font-medium max-md:font-light text-sm max-md:text-xs text-center">با ثبت نام در کشکول تمامی <Link to={'/terms?backUrl=/register'} className="text-gray-800">قوانین و شرایط</Link> را میپذیرم</p>
            </div>
        </div >
    )
}

export default RegisterLayout