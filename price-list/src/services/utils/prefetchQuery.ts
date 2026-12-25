import { QueryClient } from '@tanstack/react-query'

const queryClient = new QueryClient()

export const prefetchQuery = <T>(
    key: string[],
    fn: () => Promise<T>,
    staleTime?: number,
    retry?: number
) => {
    queryClient.prefetchQuery<T>({
        queryKey: key,
        queryFn: fn,
        staleTime,
        retry,
    })
}