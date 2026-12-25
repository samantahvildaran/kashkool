import { Link } from "react-router"

const AccessDeniedPage = () => {
    return (
        <div className="bg-black min-h-screen flex items-center justify-center flex-col gap-y-5 max-md:gap-y-3">
            <span className="text-white font-black max-md:font-bold text-4xl max-md:text-2xl text-gray-800">شما به این صفحه دسترسی ندارید </span>
            <Link to="/" className="hover:bg-white/80 transition-colors text-base max-md:text-xs flex items-center justify-center bg-white rounded-lg max-md:rounded-md px-4 max-md:px-2 w-max h-10 max-md:h-8">بازگشت به صفحه اصلی</Link>
        </div> 
    )
}

export default AccessDeniedPage