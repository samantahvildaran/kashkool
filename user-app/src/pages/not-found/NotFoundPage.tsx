import { Link } from "react-router"

const NotFoundPage = () => {
    return (
        <div className="bg-grad-gold min-h-screen flex items-center justify-center flex-col gap-y-5 max-md:gap-y-3">
            <span className="text-white font-black max-md:font-bold text-[100px] max-md:text-[60px]">404</span>
            <Link to="/" className="hover:bg-white/80 transition-colors text-base max-md:text-xs flex items-center justify-center bg-white rounded-lg max-md:rounded-md px-4 max-md:px-2 w-max h-10 max-md:h-8">بازگشت به صفحه اصلی</Link>
        </div>
    )
}

export default NotFoundPage