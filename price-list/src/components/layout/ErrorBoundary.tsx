import type { ErrorBoundaryProps } from "@/types/component-props.types"
import { Link } from "react-router"

const ErrorBoundaryComponent = ({ title = "404", errorMessage = "صفحه مورد نظر پیدا نشد", redirectPath = "/" }: ErrorBoundaryProps) => {
    return (
        <div className="font-titr w-full h-svh flex flex-col gap-y-4 items-center justify-center">
            <span className="text-8xl">{title}</span>
            <span className="text-2xl">{errorMessage}</span>
            <Link to={redirectPath} className="px-6 bg-black text-white h-10 max-md:h-8 flex items-center rounded-md hover:opacity-80 transition-opacity cursor-pointer">بازگشت به صفحه اصلی</Link>
        </div>
    )
}

export default ErrorBoundaryComponent