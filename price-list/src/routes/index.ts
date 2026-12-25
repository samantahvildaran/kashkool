import { lazy } from "react";
import { createBrowserRouter } from "react-router";

// Pages
const PagesLayout = lazy(() => import("@/components/layout/PagesLayout"))
const HomePage = lazy(() => import("@/pages/home-page/HomePage"))
const ErrorBoundary = lazy(() => import("@/components/layout/ErrorBoundary"))

const router = createBrowserRouter([
    {
        Component: PagesLayout,
        children: [
            {
                index: true,
                Component: HomePage
            }

        ]
    },
    {
        path: "*",
        Component: ErrorBoundary
    }
])

export default router