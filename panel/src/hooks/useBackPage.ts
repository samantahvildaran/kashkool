import { useSearchParams } from "react-router"

export const useBackPage = (): string => {
    const [searchParams] = useSearchParams();
    return searchParams.get('backPage') ?? "1"
}