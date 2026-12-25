import { Outlet } from "react-router"
import Header from "./Header"

const PagesLayout = () => {
    return (
        <>
            {/* Application Header */}
            <Header />

            <Outlet />
        </>
    )
}

export default PagesLayout